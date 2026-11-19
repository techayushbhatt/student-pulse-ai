const ChatConversation = require('../models/ChatConversation');
const ChatMessage = require('../models/ChatMessage');
const { processChatMessage } = require('../services/aiService');

// @desc    Send a message to the AI Assistant and receive a grounded response
// @route   POST /api/chat/message
// @access  Private
const sendChatMessage = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message content cannot be empty.',
      });
    }

    // Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await ChatConversation.findOne({
        _id: conversationId,
        student: req.user._id,
      });
    }

    if (!conversation) {
      conversation = await ChatConversation.create({
        student: req.user._id,
        title: message.substring(0, 45) + (message.length > 45 ? '...' : ''),
      });
    }

    // Save student user message
    const userMessage = await ChatMessage.create({
      conversation: conversation._id,
      student: req.user._id,
      role: 'user',
      content: message,
    });

    // Retrieve recent conversation history (last 8 messages)
    const history = await ChatMessage.find({
      conversation: conversation._id,
    })
      .sort({ createdAt: 1 })
      .limit(8);

    // Process through AI Service (grounded in DB context + knowledge base + optional Gemini LLM)
    const aiResult = await processChatMessage(req.user._id, message, history);

    // Save assistant response
    const assistantMessage = await ChatMessage.create({
      conversation: conversation._id,
      student: req.user._id,
      role: 'assistant',
      content: aiResult.reply,
      contextSnapshot: {
        careerGoal: aiResult.metadata?.targetCareer,
        readinessScore: aiResult.metadata?.readinessScore,
        topGap: null,
      },
    });

    // Update conversation timestamp
    conversation.updatedAt = new Date();
    await conversation.save();

    res.status(200).json({
      success: true,
      data: {
        conversationId: conversation._id,
        userMessage,
        assistantMessage,
        source: aiResult.source,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get chat message history
// @route   GET /api/chat/history
// @access  Private
const getChatHistory = async (req, res, next) => {
  try {
    const conversation = await ChatConversation.findOne({
      student: req.user._id,
    }).sort({ updatedAt: -1 });

    if (!conversation) {
      return res.status(200).json({
        success: true,
        data: {
          conversation: null,
          messages: [],
        },
      });
    }

    const messages = await ChatMessage.find({
      conversation: conversation._id,
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: {
        conversation,
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear chat message history
// @route   DELETE /api/chat/history
// @access  Private
const clearChatHistory = async (req, res, next) => {
  try {
    const conversation = await ChatConversation.findOne({
      student: req.user._id,
    }).sort({ updatedAt: -1 });

    if (conversation) {
      await ChatMessage.deleteMany({ conversation: conversation._id });
      await ChatConversation.findByIdAndDelete(conversation._id);
    }

    res.status(200).json({
      success: true,
      message: 'Chat history cleared successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendChatMessage, getChatHistory, clearChatHistory };

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { chatService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Bot,
  User,
  Send,
  Trash2,
  Sparkles,
  Target,
  Award,
  Layers,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';

const SUGGESTIONS = [
  'What are my biggest skill gaps?',
  'How is my career readiness score calculated?',
  'Explain the JavaScript Event Loop with an example',
  'Give me a 2-week study plan from my roadmap',
  'What HR & behavioral questions should I prepare?',
  'Explain SQL JOINs vs Window Functions',
];

export const AIChatbot = () => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await chatService.getHistory();
        if (res.data.success && res.data.data) {
          if (res.data.data.conversation) {
            setConversationId(res.data.data.conversation._id);
          }
          if (res.data.data.messages && res.data.data.messages.length > 0) {
            setMessages(res.data.data.messages);
          } else {
            // Default greeting
            setMessages([
              {
                _id: 'welcome',
                role: 'assistant',
                content: `### Welcome to StudentPulse AI Career Assistant! 👋\n\nI am your dedicated technical advisor, grounded directly in your **verified student profile and assessment records**.\n\n**Your Current Profile Snapshot:**\n- **Target Career:** ${profile?.targetCareerTitle || 'Not selected yet'}\n- **Readiness Score:** ${profile?.readinessScore || 0}%\n- **Pace:** ${profile?.learningPace || 'Balanced'}\n\nAsk me anything about your skill deficits, programming concepts, roadmap tasks, or interview preparation. You can also pick from the suggestion chips below!`,
                createdAt: new Date().toISOString(),
              },
            ]);
          }
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [profile]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSendMessage = async (textToSend) => {
    const messageContent = textToSend || inputMessage;
    if (!messageContent || messageContent.trim() === '') return;

    // Optimistically append user message
    const tempUserMsg = {
      _id: 'temp-' + Date.now(),
      role: 'user',
      content: messageContent,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, tempUserMsg]);
    setInputMessage('');
    setSending(true);

    try {
      const res = await chatService.sendMessage(messageContent, conversationId);
      if (res.data.success) {
        setConversationId(res.data.data.conversationId);
        // Replace temp with persisted assistant message
        setMessages((prev) => [
          ...prev.filter((m) => m._id !== tempUserMsg._id),
          res.data.data.userMessage,
          res.data.data.assistantMessage,
        ]);
      }
    } catch (err) {
      const errorMsg = {
        _id: 'err-' + Date.now(),
        role: 'assistant',
        content: `⚠️ Error contacting AI service: ${err.response?.data?.message || err.message}. Please try again.`,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setSending(false);
    }
  };

  const handleClearHistory = async () => {
    const confirmClear = window.confirm('Are you sure you want to clear this conversation history?');
    if (!confirmClear) return;

    try {
      await chatService.clearHistory();
      setMessages([
        {
          _id: 'cleared-welcome',
          role: 'assistant',
          content: 'Session history cleared. How can I assist you with your career goals today?',
          createdAt: new Date().toISOString(),
        },
      ]);
      setConversationId(null);
    } catch (err) {
      alert('Failed to clear chat history.');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Initializing grounded conversational AI..." />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6 h-[calc(100dvh-13.5rem)] sm:h-[calc(100dvh-12rem)] lg:h-[calc(100vh-10.5rem)] min-h-[460px] max-w-7xl mx-auto">
      {/* Left Column: Student Context Grounding Panel */}
      <div className="hidden lg:flex flex-col bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Live RAG Context
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900">Grounded Student Data</h3>
          <p className="text-[11px] text-slate-500">
            The AI assistant retrieves and validates advice against your actual MongoDB records.
          </p>
        </div>

        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Target Role</span>
            <span className="font-extrabold text-slate-900">{profile?.targetCareerTitle || 'Not Selected'}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Readiness Score</span>
            <span className="font-extrabold text-brand-600">{profile?.readinessScore || 0}%</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name</span>
            <span className="font-semibold text-slate-800">{user?.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Degree Program</span>
            <span className="font-semibold text-slate-800">{user?.degree || 'MCA'}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100 flex-1">
          <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            Quick Suggestion Prompts
          </p>
          <div className="space-y-1.5">
            {SUGGESTIONS.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendMessage(sug)}
                disabled={sending}
                className="w-full text-left p-2 rounded-xl text-[11px] font-medium text-slate-600 bg-slate-50 hover:bg-brand-50 hover:text-brand-700 border border-slate-200 transition-colors"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleClearHistory}
          className="w-full py-2 px-3 text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-slate-200"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Chat History
        </button>
      </div>

      {/* Right Column: Interactive Chat Interface */}
      <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200/90 shadow-sm flex flex-col h-full min-w-0 overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-accent-500 text-white flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">AI Career Mentor</h3>
                <span className="text-[10px] bg-accent-50 text-accent-700 font-bold px-2 py-0.5 rounded-full border border-accent-200">
                  Gemini Online
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                24×7 Doubt Solver • Coding, Roadmap & Placement Mentor
              </p>
            </div>
          </div>

          <button
            onClick={handleClearHistory}
            className="lg:hidden p-2 text-slate-400 hover:text-red-600 rounded-lg"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Message Scroll Area */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg._id || index}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-sm ${
                    isUser
                      ? 'bg-brand-600 text-white'
                      : 'bg-gradient-to-tr from-brand-700 to-accent-500 text-white'
                  }`}
                >
                  {isUser ? user?.name?.charAt(0) || 'U' : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[88%] sm:max-w-[75%] rounded-2xl p-3 sm:p-4 text-xs sm:text-sm leading-relaxed break-words min-w-0 ${
                    isUser
                      ? 'bg-brand-600 text-white rounded-tr-none font-medium'
                      : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200/80 shadow-sm whitespace-pre-wrap'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-3.5 text-xs text-slate-500 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping" />
                <span>Formulating grounded career guidance...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Box & Quick Chips */}
        <div className="p-4 border-t border-slate-100 bg-white space-y-2.5">
          <div className="flex lg:hidden gap-1.5 overflow-x-auto pb-1">
            {SUGGESTIONS.slice(0, 4).map((sug, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(sug)}
                disabled={sending}
                className="px-2.5 py-1 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700 shrink-0"
              >
                {sug}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about your skill gaps, technical concepts, or learning plan..."
              disabled={sending}
              className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={sending || !inputMessage.trim()}
              className="px-5 py-3 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white font-bold rounded-2xl transition-all shadow-md flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

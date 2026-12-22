const MockInterview = require('../models/MockInterview');
const StudentProfile = require('../models/StudentProfile');
const SkillProfile = require('../models/SkillProfile');
const {
  generateInterviewQuestions,
  evaluateInterviewSession,
} = require('../services/mockInterviewService');

// @desc    Start a new AI Mock Interview session (Technical / Non-Technical HR / Mixed)
// @route   POST /api/interviews/start
// @access  Private
const startMockInterview = async (req, res, next) => {
  try {
    const {
      targetRole,
      interviewType = 'Mixed',
      difficulty = 'Intermediate',
    } = req.body;

    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    const skillProfile = await SkillProfile.findOne({ student: req.user._id });

    const resolvedRole =
      targetRole && targetRole.trim() !== ''
        ? targetRole.trim()
        : studentProfile?.targetCareerTitle && studentProfile.targetCareerTitle !== 'Not Selected'
        ? studentProfile.targetCareerTitle
        : 'Full Stack Developer';

    const studentSkills = (skillProfile?.skills || []).map((s) => s.skillName);

    const questions = await generateInterviewQuestions({
      targetRole: resolvedRole,
      interviewType,
      difficulty,
      studentSkills,
      apiKey: process.env.GEMINI_API_KEY,
    });

    const interview = await MockInterview.create({
      student: req.user._id,
      targetRole: resolvedRole,
      interviewType,
      difficulty,
      status: 'in-progress',
      questions,
    });

    res.status(201).json({
      success: true,
      message: `${interviewType} mock interview initialized for ${resolvedRole}.`,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit answers (text or voice transcripts) and get instant AI scorecard
// @route   POST /api/interviews/:id/submit
// @access  Private
const submitMockInterview = async (req, res, next) => {
  try {
    const { answers } = req.body;

    const interview = await MockInterview.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Mock interview session not found.',
      });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your interview answers before submitting.',
      });
    }

    const evaluation = await evaluateInterviewSession({
      interview,
      submittedAnswers: answers,
      apiKey: process.env.GEMINI_API_KEY,
    });

    interview.responses = evaluation.responses;
    interview.overallScore = evaluation.overallScore;
    interview.technicalScore = evaluation.technicalScore;
    interview.communicationScore = evaluation.communicationScore;
    interview.confidenceScore = evaluation.confidenceScore;
    interview.evaluationSource = evaluation.evaluationSource;
    interview.overallFeedback = evaluation.overallFeedback;
    interview.strengths = evaluation.strengths;
    interview.improvements = evaluation.improvements;
    interview.status = 'completed';
    interview.completedAt = new Date();

    await interview.save();

    res.status(200).json({
      success: true,
      message: `Mock interview evaluated! Overall score: ${interview.overallScore}%.`,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get mock interview history for student
// @route   GET /api/interviews/history
// @access  Private
const getInterviewHistory = async (req, res, next) => {
  try {
    const interviews = await MockInterview.find({
      student: req.user._id,
      status: 'completed',
    })
      .select('-questions -responses')
      .sort({ completedAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full scorecard details for a specific mock interview
// @route   GET /api/interviews/:id
// @access  Private
const getInterviewDetail = async (req, res, next) => {
  try {
    const interview = await MockInterview.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Mock interview record not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: interview,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startMockInterview,
  submitMockInterview,
  getInterviewHistory,
  getInterviewDetail,
};

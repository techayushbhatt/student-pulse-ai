const mongoose = require('mongoose');

const interviewQuestionSchema = new mongoose.Schema({
  index: { type: Number, required: true },
  category: {
    type: String,
    enum: ['Technical', 'Coding', 'System Design', 'HR', 'Behavioral'],
    default: 'Technical',
  },
  topic: { type: String, required: true },
  question: { type: String, required: true },
  hint: { type: String, default: '' },
  idealKeyPoints: [String],
});

const interviewResponseSchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  questionText: { type: String, required: true },
  category: { type: String, default: 'Technical' },
  answerText: { type: String, default: '' },
  answerMode: {
    type: String,
    enum: ['text', 'voice'],
    default: 'text',
  },
  durationSeconds: { type: Number, default: 0 },
  wpm: { type: Number, default: 0 },
  fillerCount: { type: Number, default: 0 },
  score: { type: Number, min: 0, max: 100, default: 0 },
  strengthFeedback: { type: String, default: '' },
  improvementFeedback: { type: String, default: '' },
  idealAnswer: { type: String, default: '' },
});

const mockInterviewSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      required: true,
    },
    interviewType: {
      type: String,
      enum: ['Technical', 'Non-Technical / HR', 'Mixed'],
      default: 'Mixed',
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
    },
    questions: [interviewQuestionSchema],
    responses: [interviewResponseSchema],
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    technicalScore: { type: Number, min: 0, max: 100, default: 0 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    confidenceScore: { type: Number, min: 0, max: 100, default: 0 },
    evaluationSource: { type: String, default: 'rubric-engine' },
    overallFeedback: { type: String, default: '' },
    strengths: [String],
    improvements: [String],
    completedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MockInterview', mockInterviewSchema);

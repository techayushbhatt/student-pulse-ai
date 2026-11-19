const mongoose = require('mongoose');

const assessmentQuestionSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    question: {
      type: String,
      required: true,
    },
    codeSnippet: {
      type: String,
      default: '',
    },
    options: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
      },
    ],
    correctOptionId: {
      type: String,
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 10,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AssessmentQuestion', assessmentQuestionSchema);

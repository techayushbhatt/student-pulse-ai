const mongoose = require('mongoose');

const assessmentAttemptSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: String,
      required: true,
      trim: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    correctCount: {
      type: Number,
      required: true,
    },
    scorePercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    proficiencyLevel: {
      type: String,
      enum: ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'],
      required: true,
    },
    answers: [
      {
        questionId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'AssessmentQuestion',
        },
        questionText: String,
        selectedOptionId: String,
        correctOptionId: String,
        isCorrect: Boolean,
        topic: String,
        explanation: String,
      },
    ],
    weakTopics: [String],
    strongTopics: [String],
    feedback: {
      type: String,
      default: '',
    },
    timeSpentSeconds: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AssessmentAttempt', assessmentAttemptSchema);

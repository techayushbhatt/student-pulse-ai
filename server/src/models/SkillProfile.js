const mongoose = require('mongoose');

const assessedSkillSchema = new mongoose.Schema({
  skillName: {
    type: String,
    required: true,
    trim: true,
  },
  proficiencyLevel: {
    type: String,
    enum: ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Novice',
  },
  scorePercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  assessmentCount: {
    type: Number,
    default: 1,
  },
  lastAssessedAt: {
    type: Date,
    default: Date.now,
  },
  strongTopics: [String],
  weakTopics: [String],
});

const skillProfileSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    skills: [assessedSkillSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SkillProfile', skillProfileSchema);

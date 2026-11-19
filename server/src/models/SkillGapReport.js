const mongoose = require('mongoose');

const skillGapItemSchema = new mongoose.Schema({
  skillName: {
    type: String,
    required: true,
  },
  requiredLevel: {
    type: String,
    required: true,
  },
  requiredScore: {
    type: Number,
    required: true,
  },
  currentLevel: {
    type: String,
    default: 'Unassessed',
  },
  currentScore: {
    type: Number,
    default: 0,
  },
  gapScore: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['strong', 'partial', 'missing'],
    required: true,
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium',
  },
  weight: {
    type: Number,
    default: 3,
  },
  isMandatory: {
    type: Boolean,
    default: true,
  },
  recommendation: {
    type: String,
    default: '',
  },
});

const skillGapReportSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    career: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CareerPath',
      required: true,
    },
    careerTitle: {
      type: String,
      required: true,
    },
    overallReadinessScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    readinessLevel: {
      type: String,
      default: 'Beginning Preparation',
    },
    readinessBreakdown: {
      skillCoverage: { type: Number, default: 0 },
      proficiencyMatch: { type: Number, default: 0 },
      roadmapProgress: { type: Number, default: 0 },
    },
    gaps: [skillGapItemSchema],
    strongSkillsCount: {
      type: Number,
      default: 0,
    },
    partialSkillsCount: {
      type: Number,
      default: 0,
    },
    missingSkillsCount: {
      type: Number,
      default: 0,
    },
    calculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SkillGapReport', skillGapReportSchema);

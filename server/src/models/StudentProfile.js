const mongoose = require('mongoose');

const studentProfileSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    targetCareer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CareerPath',
      default: null,
    },
    targetCareerTitle: {
      type: String,
      default: 'Not Selected',
    },
    targetCareerSlug: {
      type: String,
      default: '',
    },
    readinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    learningPace: {
      type: String,
      enum: ['Accelerated (15+ hrs/wk)', 'Balanced (8-12 hrs/wk)', 'Casual (4-6 hrs/wk)'],
      default: 'Balanced (8-12 hrs/wk)',
    },
    preferredStudyHoursPerWeek: {
      type: Number,
      default: 10,
    },
    bio: {
      type: String,
      maxlength: 300,
      default: '',
    },
    githubUrl: {
      type: String,
      default: '',
    },
    linkedinUrl: {
      type: String,
      default: '',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    latestResumeAnalysis: {
      fileName: { type: String, default: '' },
      atsScore: { type: Number, default: 0 },
      matchTier: { type: String, default: '' },
      targetRole: { type: String, default: '' },
      wordCount: { type: Number, default: 0 },
      matchedSkills: [String],
      missingSkills: [mongoose.Schema.Types.Mixed],
      bonusSkills: [String],
      sectionChecks: [mongoose.Schema.Types.Mixed],
      recommendations: [String],
      suggestedAdditions: [String],
      bulletRewrites: [mongoose.Schema.Types.Mixed],
      recommendedCareers: [mongoose.Schema.Types.Mixed],
      aiCritique: { type: String, default: '' },
      analyzedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StudentProfile', studentProfileSchema);

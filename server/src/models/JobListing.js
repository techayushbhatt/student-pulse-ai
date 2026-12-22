const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  note: { type: String, default: '' },
  resumeLink: { type: String, default: '' },
  atsScoreSnapshot: { type: Number, default: null },
  appliedAt: { type: Date, default: Date.now },
});

const jobListingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    companyInitials: { type: String, required: true },
    location: { type: String, required: true },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Internship', 'Campus Drive', 'Off-Campus'],
      default: 'Full-Time',
    },
    salaryLpa: { type: String, required: true },
    experienceLevel: { type: String, default: 'Fresher / MCA Graduate' },
    targetCareers: [String],
    requiredSkills: [String],
    minReadinessScore: { type: Number, default: 55 },
    deadline: { type: String, default: 'Open Rolling Applications' },
    postedLabel: { type: String, default: 'Recently Added' },
    applyUrl: { type: String, required: true },
    description: { type: String, required: true },
    highlights: [String],
    isSampleCurated: { type: Boolean, default: true },
    bookmarkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    appliedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    applications: [jobApplicationSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('JobListing', jobListingSchema);

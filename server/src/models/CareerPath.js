const mongoose = require('mongoose');

const skillRequirementSchema = new mongoose.Schema({
  skillName: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    default: 'Core Technical',
  },
  requiredProficiency: {
    type: String,
    enum: ['Novice', 'Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Intermediate',
  },
  requiredScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 70,
  },
  weight: {
    type: Number,
    min: 1,
    max: 5,
    default: 3,
  },
  isMandatory: {
    type: Boolean,
    default: true,
  },
  description: {
    type: String,
    default: '',
  },
});

const careerPathSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Software Engineering',
    },
    description: {
      type: String,
      required: true,
    },
    demandLevel: {
      type: String,
      enum: ['Moderate', 'High', 'Very High'],
      default: 'High',
    },
    salaryRange: {
      type: String,
      default: '₹6 - ₹14 LPA (MCA Graduate benchmark)',
    },
    overview: {
      type: String,
      default: '',
    },
    requiredSkills: [skillRequirementSchema],
    popularFrameworks: [String],
    typicalInterviewTopics: [String],
    iconName: {
      type: String,
      default: 'Code',
    },
    isCustom: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CareerPath', careerPathSchema);

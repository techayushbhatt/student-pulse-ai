const mongoose = require('mongoose');

const taskResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  platform: { type: String, default: 'Web' },
  resourceType: {
    type: String,
    enum: ['YouTube Video', 'YouTube Channel', 'Website', 'Documentation', 'Course', 'Practice'],
    default: 'Website',
  },
  isFree: { type: Boolean, default: true },
});

const roadmapTaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  skillTarget: {
    type: String,
    required: true,
  },
  resourceType: {
    type: String,
    enum: ['Documentation', 'Course', 'Video', 'Hands-on Lab', 'Coding Challenge', 'Project'],
    default: 'Documentation',
  },
  resourceUrl: {
    type: String,
    default: '',
  },
  resources: [taskResourceSchema],
  studyStrategy: {
    type: String,
    default: '',
  },
  milestoneTarget: {
    type: String,
    default: '',
  },
  estimatedHours: {
    type: Number,
    default: 4,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
    default: null,
  },
});

const roadmapPhaseSchema = new mongoose.Schema({
  phaseNumber: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  durationWeeks: {
    type: Number,
    default: 2,
  },
  targetSkills: [String],
  tasks: [roadmapTaskSchema],
});

const learningRoadmapSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
    },
    totalTasks: {
      type: Number,
      default: 0,
    },
    completedTasks: {
      type: Number,
      default: 0,
    },
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    estimatedWeeks: {
      type: Number,
      default: 8,
    },
    phases: [roadmapPhaseSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Method to recalculate roadmap progress
learningRoadmapSchema.methods.recalculateProgress = function () {
  let total = 0;
  let completed = 0;

  this.phases.forEach((phase) => {
    phase.tasks.forEach((task) => {
      total++;
      if (task.isCompleted) completed++;
    });
  });

  this.totalTasks = total;
  this.completedTasks = completed;
  this.progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  return this.progressPercentage;
};

module.exports = mongoose.model('LearningRoadmap', learningRoadmapSchema);

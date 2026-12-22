const LearningRoadmap = require('../models/LearningRoadmap');
const StudentProfile = require('../models/StudentProfile');
const { generatePersonalizedRoadmap, getCuratedResourcesCatalog } = require('../services/roadmapGenerator');
const {
  getFullCuratedResourcesCatalog,
  searchCuratedCatalog,
  generateDynamicStudyPack,
} = require('../services/extendedStudyCatalog');
const { calculateSkillGapAnalysis } = require('../services/gapAnalysisEngine');

// @desc    Generate personalized roadmap based on current career and skills
// @route   POST /api/roadmaps/generate
// @access  Private
const generateRoadmap = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });

    if (!studentProfile || !studentProfile.targetCareer) {
      return res.status(400).json({
        success: false,
        message: 'Please select a target career path before generating a roadmap.',
      });
    }

    const roadmap = await generatePersonalizedRoadmap(
      req.user._id,
      studentProfile.targetCareer
    );

    res.status(201).json({
      success: true,
      message: 'Personalized learning roadmap generated successfully.',
      data: roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get active roadmap for logged in student
// @route   GET /api/roadmaps
// @access  Private
const getActiveRoadmap = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.findOne({
      student: req.user._id,
      isActive: true,
    });

    if (!roadmap) {
      return res.status(200).json({
        success: true,
        hasRoadmap: false,
        message: 'No active roadmap found. Select a career goal to generate your roadmap.',
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      hasRoadmap: true,
      data: roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get roadmap by ID
// @route   GET /api/roadmaps/:id
// @access  Private
const getRoadmapById = async (req, res, next) => {
  try {
    const roadmap = await LearningRoadmap.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: roadmap,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle task completion status
// @route   PATCH /api/roadmaps/tasks/:taskId
// @access  Private
const toggleRoadmapTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const roadmap = await LearningRoadmap.findOne({
      student: req.user._id,
      'phases.tasks._id': taskId,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: 'Roadmap task not found.',
      });
    }

    let taskFound = null;

    for (const phase of roadmap.phases) {
      const task = phase.tasks.id(taskId);
      if (task) {
        task.isCompleted = !task.isCompleted;
        task.completedAt = task.isCompleted ? new Date() : null;
        taskFound = task;
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({
        success: false,
        message: 'Task could not be located in roadmap phases.',
      });
    }

    // Recalculate progress on roadmap
    roadmap.recalculateProgress();
    await roadmap.save();

    // Recalculate skill gap and readiness score with the new roadmap progress
    let updatedGapReport = null;
    if (roadmap.career) {
      updatedGapReport = await calculateSkillGapAnalysis(req.user._id, roadmap.career);
    }

    res.status(200).json({
      success: true,
      message: `Task "${taskFound.title}" marked as ${taskFound.isCompleted ? 'completed' : 'incomplete'}.`,
      data: {
        task: taskFound,
        roadmapProgress: roadmap.progressPercentage,
        completedTasks: roadmap.completedTasks,
        totalTasks: roadmap.totalTasks,
        updatedReadinessScore: updatedGapReport ? updatedGapReport.overallReadinessScore : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get curated learning courses, YouTube channels & website study directory
// @route   GET /api/roadmaps/resources
// @access  Private
const getResourcesCatalog = async (req, res, next) => {
  try {
    const includeExtended = req.query.includeExtended === 'true';
    const catalog = includeExtended
      ? getFullCuratedResourcesCatalog()
      : getCuratedResourcesCatalog();
    res.status(200).json({
      success: true,
      data: catalog,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search unlimited study material across curated CS/MCA subjects + on-demand AI/knowledge study pack
// @route   GET /api/roadmaps/resources/search?q=...&deep=true
// @access  Private
const searchStudyResources = async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const deep = req.query.deep === 'true';

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter at least 2 characters to search study material.',
      });
    }

    const curatedMatches = searchCuratedCatalog(q);
    let dynamicStudyPack = null;

    if (deep || curatedMatches.length === 0) {
      dynamicStudyPack = await generateDynamicStudyPack(q);
    }

    res.status(200).json({
      success: true,
      query: q,
      data: {
        curatedMatches,
        dynamicStudyPack,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateRoadmap,
  getActiveRoadmap,
  getRoadmapById,
  toggleRoadmapTask,
  getResourcesCatalog,
  searchStudyResources,
};

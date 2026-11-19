const CareerPath = require('../models/CareerPath');
const StudentProfile = require('../models/StudentProfile');
const { calculateSkillGapAnalysis } = require('../services/gapAnalysisEngine');
const { generatePersonalizedRoadmap } = require('../services/roadmapGenerator');

// @desc    Get all available career paths
// @route   GET /api/careers
// @access  Public or Private
const getAllCareers = async (req, res, next) => {
  try {
    const careers = await CareerPath.find().sort({ title: 1 });
    res.status(200).json({
      success: true,
      count: careers.length,
      data: careers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single career path by ID or slug
// @route   GET /api/careers/:id
// @access  Public or Private
const getCareerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let career;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      career = await CareerPath.findById(id);
    } else {
      career = await CareerPath.findOne({ slug: id.toLowerCase() });
    }

    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career path not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: career,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Select or change career goal for logged in student
// @route   POST /api/careers/select
// @access  Private
const selectCareerGoal = async (req, res, next) => {
  try {
    const { careerId } = req.body;

    if (!careerId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid careerId.',
      });
    }

    const career = await CareerPath.findById(careerId);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career path not found.',
      });
    }

    // Update student's target career
    const profile = await StudentProfile.findOneAndUpdate(
      { student: req.user._id },
      {
        targetCareer: career._id,
        targetCareerTitle: career.title,
        targetCareerSlug: career.slug,
        onboardingCompleted: true,
      },
      { new: true, upsert: true }
    );

    // Automatically recalculate Skill Gap Analysis
    const gapReport = await calculateSkillGapAnalysis(req.user._id, career._id);

    // Automatically generate / update personalized roadmap
    const roadmap = await generatePersonalizedRoadmap(req.user._id, career._id);

    res.status(200).json({
      success: true,
      message: `Career goal set to ${career.title}. Skill gaps and personalized roadmap generated!`,
      data: {
        profile,
        career,
        gapReport,
        roadmap,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllCareers, getCareerById, selectCareerGoal };

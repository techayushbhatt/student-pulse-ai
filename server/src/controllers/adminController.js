const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const SkillGapReport = require('../models/SkillGapReport');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const AssessmentQuestion = require('../models/AssessmentQuestion');
const MockInterview = require('../models/MockInterview');
const JobListing = require('../models/JobListing');

// @desc    Get college/batch-wide real analytics from MongoDB for Placement Admin
// @route   GET /api/admin/overview
// @access  Private (Admin Only)
const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalStudents,
      profiles,
      gapReports,
      totalAttempts,
      totalInterviews,
      totalQuestions,
      totalJobs,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      StudentProfile.find().populate('student', 'name email degree graduationYear'),
      SkillGapReport.find(),
      AssessmentAttempt.countDocuments(),
      MockInterview.countDocuments({ status: 'completed' }),
      AssessmentQuestion.countDocuments(),
      JobListing.countDocuments(),
    ]);

    const readinessScores = profiles
      .filter((p) => p.student)
      .map((p) => p.readinessScore || 0);
    const averageReadiness =
      readinessScores.length > 0
        ? Math.round(readinessScores.reduce((a, b) => a + b, 0) / readinessScores.length)
        : 0;
    const placementReadyCount = readinessScores.filter((s) => s >= 75).length;

    // Career distribution across batch
    const careerCounts = {};
    profiles.forEach((p) => {
      if (!p.student) return;
      const role = p.targetCareerTitle || 'Not Selected';
      careerCounts[role] = (careerCounts[role] || 0) + 1;
    });
    const careerDistribution = Object.entries(careerCounts).map(([career, count]) => ({
      career,
      count,
    }));

    // Most common missing/partial skills across all student gap reports
    const skillDeficitMap = {};
    gapReports.forEach((rep) => {
      (rep.gaps || []).forEach((g) => {
        if (g.status === 'missing' || g.status === 'partial') {
          skillDeficitMap[g.skillName] = (skillDeficitMap[g.skillName] || 0) + 1;
        }
      });
    });
    const topSkillDeficits = Object.entries(skillDeficitMap)
      .map(([skill, studentsAffected]) => ({ skill, studentsAffected }))
      .sort((a, b) => b.studentsAffected - a.studentsAffected)
      .slice(0, 8);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        averageReadiness,
        placementReadyCount,
        totalAttempts,
        totalInterviews,
        totalQuestions,
        totalJobs,
        careerDistribution,
        topSkillDeficits,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students with readiness & career goal summary
// @route   GET /api/admin/students
// @access  Private (Admin Only)
const getAllStudents = async (req, res, next) => {
  try {
    const users = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    const profiles = await StudentProfile.find();
    const profileMap = new Map();
    profiles.forEach((p) => profileMap.set(p.student.toString(), p));

    const list = users.map((u) => {
      const p = profileMap.get(u._id.toString());
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        degree: u.degree,
        college: u.college,
        graduationYear: u.graduationYear,
        isVerified: u.isVerified !== false,
        targetCareerTitle: p?.targetCareerTitle || 'Not Selected',
        readinessScore: p?.readinessScore || 0,
        atsScore: p?.latestResumeAnalysis?.atsScore || null,
        createdAt: u.createdAt,
      };
    });

    res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assessment questions list (optional skill filter)
// @route   GET /api/admin/questions
// @access  Private (Admin Only)
const getAdminQuestions = async (req, res, next) => {
  try {
    const query = req.query.skill ? { skill: req.query.skill } : {};
    const questions = await AssessmentQuestion.find(query).sort({ skill: 1, createdAt: -1 });
    res.status(200).json({ success: true, count: questions.length, data: questions });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new MCQ assessment question to MongoDB bank
// @route   POST /api/admin/questions
// @access  Private (Admin Only)
const createAdminQuestion = async (req, res, next) => {
  try {
    const { skill, topic, difficulty, question, codeSnippet, options, correctOptionId, explanation } =
      req.body;

    if (!skill || !topic || !question || !Array.isArray(options) || options.length < 2 || !correctOptionId) {
      return res.status(400).json({
        success: false,
        message: 'Skill, topic, question, options (>=2), and correctOptionId are required.',
      });
    }

    const created = await AssessmentQuestion.create({
      skill,
      topic,
      difficulty: difficulty || 'Intermediate',
      question,
      codeSnippet: codeSnippet || '',
      options,
      correctOptionId,
      explanation: explanation || '',
    });

    res.status(201).json({
      success: true,
      message: `Question added to ${skill} question bank.`,
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an assessment question
// @route   DELETE /api/admin/questions/:id
// @access  Private (Admin Only)
const deleteAdminQuestion = async (req, res, next) => {
  try {
    const deleted = await AssessmentQuestion.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Question not found.' });
    }
    res.status(200).json({ success: true, message: 'Question deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Post a new job / campus drive into Placement Feed
// @route   POST /api/admin/jobs
// @access  Private (Admin Only)
const createAdminJob = async (req, res, next) => {
  try {
    const {
      title,
      company,
      location,
      workMode,
      jobType,
      salaryLpa,
      targetCareers,
      requiredSkills,
      minReadinessScore,
      deadline,
      applyUrl,
      description,
    } = req.body;

    if (!title || !company || !location || !salaryLpa || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, salary/stipend, and description are required.',
      });
    }

    const initials = company
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');

    const job = await JobListing.create({
      title,
      company,
      companyInitials: initials || 'SP',
      location,
      workMode: workMode || 'Hybrid',
      jobType: jobType || 'Campus Drive',
      salaryLpa,
      targetCareers: Array.isArray(targetCareers) ? targetCareers : [],
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      minReadinessScore: Number(minReadinessScore || 60),
      deadline: deadline || 'Apply This Month',
      postedLabel: 'Verified Campus Posting',
      applyUrl: applyUrl || 'https://www.linkedin.com/jobs/',
      description,
      isSampleCurated: false,
    });

    res.status(201).json({
      success: true,
      message: `Job "${title}" at ${company} published to Placement Feed.`,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job listing
// @route   DELETE /api/admin/jobs/:id
// @access  Private (Admin Only)
const deleteAdminJob = async (req, res, next) => {
  try {
    const deleted = await JobListing.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }
    res.status(200).json({ success: true, message: 'Job listing removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminOverview,
  getAllStudents,
  getAdminQuestions,
  createAdminQuestion,
  deleteAdminQuestion,
  createAdminJob,
  deleteAdminJob,
};

const http = require('http');
const https = require('https');
const SkillProfile = require('../models/SkillProfile');
const SkillGapReport = require('../models/SkillGapReport');
const StudentProfile = require('../models/StudentProfile');
const LearningRoadmap = require('../models/LearningRoadmap');
const CareerPath = require('../models/CareerPath');
const { calculateSkillGapAnalysis } = require('../services/gapAnalysisEngine');
const { generatePersonalizedRoadmap } = require('../services/roadmapGenerator');
const {
  analyzeResumeAgainstCareer,
  extractTextFromUploadedFile,
  recommendCareersFromResume,
} = require('../services/resumeAnalysisEngine');

// @desc    Get logged in student's assessed skills profile
// @route   GET /api/skills/profile
// @access  Private
const getStudentSkillProfile = async (req, res, next) => {
  try {
    let skillProfile = await SkillProfile.findOne({ student: req.user._id });
    if (!skillProfile) {
      skillProfile = { student: req.user._id, skills: [] };
    }
    res.status(200).json({ success: true, data: skillProfile });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skill gap analysis against current target career
// @route   GET /api/skills/gap-analysis
// @access  Private
const getStudentGapAnalysis = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });

    if (!studentProfile || !studentProfile.targetCareer) {
      return res.status(200).json({
        success: true,
        hasSelectedCareer: false,
        message: 'No career goal selected yet. Select a goal or discover one from your resume.',
        data: null,
      });
    }

    const gapReport = await calculateSkillGapAnalysis(req.user._id, studentProfile.targetCareer);

    res.status(200).json({
      success: true,
      hasSelectedCareer: true,
      data: gapReport,
    });
  } catch (error) {
    next(error);
  }
};

const resolveResumeTextInput = async (req, minLength = 20) => {
  let resumeText = req.body.resumeText || '';
  let fileName = '';

  if (req.file) {
    fileName = req.file.originalname;
    try {
      resumeText = await extractTextFromUploadedFile(req.file);
    } catch (parseErr) {
      const err = new Error(parseErr.message || 'Unable to parse uploaded resume file.');
      err.statusCode = 400;
      throw err;
    }
  }

  if (!resumeText || resumeText.trim().length < minLength) {
    const err = new Error(
      `Please paste resume text or upload a readable PDF/DOCX/TXT file (minimum ${minLength} characters).`
    );
    err.statusCode = 400;
    throw err;
  }

  return { resumeText, fileName };
};

// @desc    Discover Top matching Career Goals from uploaded PDF/DOCX/TXT resume or skill text
// @route   POST /api/skills/recommend-from-resume
// @access  Private
const recommendGoalsFromResume = async (req, res, next) => {
  try {
    let resolved;
    try {
      resolved = await resolveResumeTextInput(req, 15);
    } catch (inputErr) {
      return res.status(inputErr.statusCode || 400).json({
        success: false,
        message: inputErr.message,
      });
    }

    const { resumeText: text, fileName } = resolved;
    const allCareers = await CareerPath.find();
    const result = recommendCareersFromResume(text, allCareers);

    res.status(200).json({
      success: true,
      message: 'Analyzed resume and ranked your best-matching career goals.',
      data: {
        fileName,
        extractedTextPreview: text.slice(0, 600),
        ...result,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Analyze student resume (JSON text OR PDF/DOCX/TXT upload) against chosen or target career
// @route   POST /api/skills/analyze-resume
// @access  Private
const analyzeStudentResume = async (req, res, next) => {
  try {
    let resolved;
    try {
      resolved = await resolveResumeTextInput(req, 20);
    } catch (inputErr) {
      return res.status(inputErr.statusCode || 400).json({
        success: false,
        message: inputErr.message,
      });
    }

    const { resumeText, fileName } = resolved;

    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    const allCareers = await CareerPath.find();

    // Allow analyzing for an explicitly selected targetCareerId, or fall back to profile's targetCareer, or auto-pick best match!
    let careerPath = null;
    if (req.body.targetCareerId) {
      careerPath = allCareers.find((c) => c._id.toString() === req.body.targetCareerId);
    } else if (studentProfile && studentProfile.targetCareer) {
      careerPath = allCareers.find((c) => c._id.toString() === studentProfile.targetCareer.toString());
    }

    if (!careerPath && allCareers.length > 0) {
      const rec = recommendCareersFromResume(resumeText, allCareers);
      const topId = rec.recommendations[0]?.careerId;
      careerPath = allCareers.find((c) => c._id.toString() === topId?.toString()) || allCareers[0];
    }

    if (!careerPath) {
      return res.status(404).json({
        success: false,
        message: 'No career path benchmarks found in database.',
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const analysis = await analyzeResumeAgainstCareer(
      resumeText,
      careerPath,
      apiKey,
      allCareers,
      fileName
    );

    if (studentProfile) {
      studentProfile.latestResumeAnalysis = analysis;
      await studentProfile.save();
    }

    res.status(200).json({
      success: true,
      message: `Resume analyzed for ${careerPath.title}! ATS Match Score: ${analysis.atsScore}%.`,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest saved resume analysis
// @route   GET /api/skills/resume-analysis
// @access  Private
const getLatestResumeAnalysis = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    res.status(200).json({
      success: true,
      data: studentProfile?.latestResumeAnalysis || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply a discovered or chosen career goal, compute gap analysis & generate roadmap immediately
// @route   POST /api/skills/apply-goal-and-analyze
// @access  Private
const applyGoalAndAnalyze = async (req, res, next) => {
  try {
    const { careerId } = req.body;
    if (!careerId) {
      return res.status(400).json({ success: false, message: 'careerId is required.' });
    }

    const career = await CareerPath.findById(careerId);
    if (!career) {
      return res.status(404).json({ success: false, message: 'Career path not found.' });
    }

    await StudentProfile.findOneAndUpdate(
      { student: req.user._id },
      {
        targetCareer: career._id,
        targetCareerTitle: career.title,
        targetCareerSlug: career.slug,
        onboardingCompleted: true,
      },
      { new: true, upsert: true }
    );

    const gapReport = await calculateSkillGapAnalysis(req.user._id, career._id);
    const roadmap = await generatePersonalizedRoadmap(req.user._id, career._id);

    res.status(200).json({
      success: true,
      message: `Goal set to ${career.title}! Skill gaps and personalized roadmap updated.`,
      data: { gapReport, roadmap },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Scikit-learn ML Predictive Insights and Peer Cohort Clustering
// @route   GET /api/skills/predictive-insights
// @access  Private
const getPredictiveInsights = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    const skillProfile = await SkillProfile.findOne({ student: req.user._id });
    const latestGapReport = await SkillGapReport.findOne({ student: req.user._id }).sort({ calculatedAt: -1 });
    const activeRoadmap = await LearningRoadmap.findOne({ student: req.user._id, isActive: true });

    const coverage = latestGapReport?.readinessBreakdown?.skillCoverage || 0;
    const proficiency = latestGapReport?.readinessBreakdown?.proficiencyMatch || 0;
    const roadmap = activeRoadmap?.progressPercentage || 0;
    const hours = studentProfile?.preferredStudyHoursPerWeek || 10;
    const assessments = skillProfile?.skills?.length || 0;

    const payload = JSON.stringify({
      skillCoverage: coverage,
      proficiencyMatch: proficiency,
      roadmapProgress: roadmap,
      weeklyHours: hours,
      assessmentsCount: assessments,
    });

    const rawMlUrl = (process.env.PYTHON_ML_URL || 'http://127.0.0.1:5001').trim().replace(/\/+$/, '');
    const normalizedMlUrl = /^https?:\/\//i.test(rawMlUrl) ? rawMlUrl : `https://${rawMlUrl}`;
    const parsedMlUrl = new URL(`${normalizedMlUrl}/predict-readiness`);
    const transport = parsedMlUrl.protocol === 'https:' ? https : http;
    const isRemoteMl = parsedMlUrl.hostname !== '127.0.0.1' && parsedMlUrl.hostname !== 'localhost';

    const requestOptions = {
      hostname: parsedMlUrl.hostname,
      port: parsedMlUrl.port || (parsedMlUrl.protocol === 'https:' ? 443 : 80),
      path: parsedMlUrl.pathname + parsedMlUrl.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: isRemoteMl ? 6500 : 2500,
    };

    const callPythonService = () =>
      new Promise((resolve, reject) => {
        const pyReq = transport.request(requestOptions, (pyRes) => {
          let responseData = '';
          pyRes.on('data', (chunk) => (responseData += chunk));
          pyRes.on('end', () => {
            try {
              if (pyRes.statusCode === 200) {
                return resolve(JSON.parse(responseData));
              }
              reject(new Error(`Python service status ${pyRes.statusCode}`));
            } catch (err) {
              reject(err);
            }
          });
        });

        pyReq.on('error', (err) => reject(err));
        pyReq.on('timeout', () => {
          pyReq.destroy();
          reject(new Error('Timeout calling Python service'));
        });

        pyReq.write(payload);
        pyReq.end();
      });

    try {
      const mlResult = await callPythonService();
      return res.status(200).json({
        success: true,
        source: 'scikit-learn-python-microservice',
        data: mlResult,
      });
    } catch (pyErr) {
      const predictedScore = Math.min(
        100,
        Math.round(proficiency * 0.42 + coverage * 0.36 + roadmap * 0.22)
      );

      let cohort = 'Foundation Starter (Focus on Mandatory Skills)';
      if (predictedScore >= 80) cohort = 'Industry Qualified (Ready for Mock Interviews)';
      else if (predictedScore >= 50) cohort = 'Core Competency Builder (Accelerate Roadmap Execution)';

      return res.status(200).json({
        success: true,
        source: 'local-ml-engine',
        data: {
          predictedReadinessScore: predictedScore,
          cohortCluster: cohort,
          featureImportance: {
            'Proficiency Match': 41.8,
            'Skill Coverage': 35.4,
            'Roadmap Progress': 22.8,
          },
          recommendation: 'Complete pending roadmap tasks and mock interviews to accelerate readiness score velocity.',
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentSkillProfile,
  getStudentGapAnalysis,
  getPredictiveInsights,
  analyzeStudentResume,
  getLatestResumeAnalysis,
  recommendGoalsFromResume,
  applyGoalAndAnalyze,
};

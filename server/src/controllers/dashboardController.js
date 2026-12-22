const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const SkillProfile = require('../models/SkillProfile');
const SkillGapReport = require('../models/SkillGapReport');
const LearningRoadmap = require('../models/LearningRoadmap');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const MockInterview = require('../models/MockInterview');
const JobListing = require('../models/JobListing');

// @desc    Get consolidated overview for Student Dashboard
// @route   GET /api/dashboard/overview
// @access  Private
const getDashboardOverview = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const studentProfile = await StudentProfile.findOne({ student: studentId }).populate('targetCareer');
    const skillProfile = await SkillProfile.findOne({ student: studentId });
    const activeRoadmap = await LearningRoadmap.findOne({ student: studentId, isActive: true });
    const latestGapReport = await SkillGapReport.findOne({ student: studentId }).sort({ calculatedAt: -1 });
    const allAttempts = await AssessmentAttempt.find({ student: studentId })
      .select('-answers')
      .sort({ createdAt: -1 })
      .limit(12);
    const completedInterviews = await MockInterview.find({
      student: studentId,
      status: 'completed',
    })
      .select('targetRole interviewType overallScore technicalScore communicationScore completedAt')
      .sort({ completedAt: -1 })
      .limit(5);
    const savedJobsCount = await JobListing.countDocuments({ bookmarkedBy: studentId });

    const assessedSkills = skillProfile ? skillProfile.skills : [];
    const assessedCount = assessedSkills.length;
    let averageSkillScore = 0;
    if (assessedCount > 0) {
      const sum = assessedSkills.reduce((acc, curr) => acc + (curr.scorePercentage || 0), 0);
      averageSkillScore = Math.round(sum / assessedCount);
    }

    const recentAttempts = allAttempts.slice(0, 5);
    const assessmentTrend = [...allAttempts]
      .reverse()
      .map((a, idx) => ({
        attemptLabel: `#${idx + 1} ${a.skill.split(' ')[0]}`,
        skill: a.skill,
        score: a.scorePercentage,
        date: new Date(a.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      }));

    const hasCareer = !!(studentProfile && studentProfile.targetCareer);
    const hasAssessments = assessedCount > 0;
    const hasRoadmap = !!(activeRoadmap && activeRoadmap.phases && activeRoadmap.phases.length > 0);

    let onboardingStep = 'COMPLETED';
    let needsOnboarding = false;

    if (!hasCareer) {
      needsOnboarding = true;
      onboardingStep = 'SELECT_CAREER';
    } else if (!hasAssessments) {
      needsOnboarding = true;
      onboardingStep = 'TAKE_ASSESSMENT';
    }

    res.status(200).json({
      success: true,
      data: {
        student: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          college: req.user.college,
          degree: req.user.degree,
          graduationYear: req.user.graduationYear,
        },
        profile: studentProfile,
        targetCareer: studentProfile?.targetCareer || null,
        targetCareerTitle: studentProfile?.targetCareerTitle || 'Not Selected',
        careerReadinessScore: studentProfile?.readinessScore || 0,
        readinessLevel: latestGapReport?.readinessLevel || 'Beginning Preparation',
        readinessBreakdown: latestGapReport?.readinessBreakdown || {
          skillCoverage: 0,
          proficiencyMatch: 0,
          roadmapProgress: activeRoadmap?.progressPercentage || 0,
        },
        skills: {
          assessedCount,
          averageScore: averageSkillScore,
          list: assessedSkills,
        },
        skillGaps: latestGapReport
          ? {
              totalRequired: latestGapReport.gaps.length,
              strongCount: latestGapReport.strongSkillsCount,
              partialCount: latestGapReport.partialSkillsCount,
              missingCount: latestGapReport.missingSkillsCount,
              gaps: latestGapReport.gaps,
            }
          : null,
        roadmap: activeRoadmap
          ? {
              id: activeRoadmap._id,
              title: activeRoadmap.title,
              progressPercentage: activeRoadmap.progressPercentage,
              totalTasks: activeRoadmap.totalTasks,
              completedTasks: activeRoadmap.completedTasks,
              estimatedWeeks: activeRoadmap.estimatedWeeks,
            }
          : null,
        recentAttempts,
        assessmentTrend,
        mockInterviews: {
          count: completedInterviews.length,
          latestScore: completedInterviews[0]?.overallScore ?? null,
          latestRole: completedInterviews[0]?.targetRole ?? null,
          history: completedInterviews,
        },
        savedJobsCount,
        resumeSummary: studentProfile?.latestResumeAnalysis?.atsScore
          ? {
              atsScore: studentProfile.latestResumeAnalysis.atsScore,
              targetRole: studentProfile.latestResumeAnalysis.targetRole,
              matchTier: studentProfile.latestResumeAnalysis.matchTier,
            }
          : null,
        onboarding: {
          needsOnboarding,
          step: onboardingStep,
          hasCareer,
          hasAssessments,
          hasRoadmap,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardOverview };

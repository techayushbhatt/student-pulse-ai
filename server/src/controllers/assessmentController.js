const AssessmentQuestion = require('../models/AssessmentQuestion');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const SkillProfile = require('../models/SkillProfile');
const StudentProfile = require('../models/StudentProfile');
const { calculateSkillGapAnalysis, getProficiencyLevel } = require('../services/gapAnalysisEngine');
const { generatePersonalizedRoadmap } = require('../services/roadmapGenerator');

const SUPPORTED_SKILLS = [
  'JavaScript',
  'React',
  'HTML',
  'CSS',
  'SQL',
  'Database Management',
  'Java',
  'Python',
  'Data Structures',
  'Problem Solving',
];

// @desc    Get all testable skills with student's current assessment status
// @route   GET /api/assessments
// @access  Private
const getAssessmentSkills = async (req, res, next) => {
  try {
    const skillProfile = await SkillProfile.findOne({ student: req.user._id });
    const userSkillsMap = new Map();

    if (skillProfile && skillProfile.skills) {
      skillProfile.skills.forEach((s) => {
        userSkillsMap.set(s.skillName.toLowerCase(), s);
      });
    }

    // Get question count per skill
    const questionCounts = await AssessmentQuestion.aggregate([
      { $group: { _id: '$skill', count: { $sum: 1 } } },
    ]);
    const countsMap = new Map();
    questionCounts.forEach((c) => countsMap.set(c._id.toLowerCase(), c.count));

    const skillsList = SUPPORTED_SKILLS.map((skillName) => {
      const studentSkill = userSkillsMap.get(skillName.toLowerCase());
      return {
        skillName,
        totalQuestionsAvailable: countsMap.get(skillName.toLowerCase()) || 0,
        isAssessed: !!studentSkill,
        scorePercentage: studentSkill ? studentSkill.scorePercentage : null,
        proficiencyLevel: studentSkill ? studentSkill.proficiencyLevel : 'Unassessed',
        lastAssessedAt: studentSkill ? studentSkill.lastAssessedAt : null,
        assessmentCount: studentSkill ? studentSkill.assessmentCount : 0,
      };
    });

    res.status(200).json({
      success: true,
      data: skillsList,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assessment questions for a specific skill (sanitized without correct answers)
// @route   GET /api/assessments/:skill
// @access  Private
const getAssessmentQuestions = async (req, res, next) => {
  try {
    const { skill } = req.params;

    // Search case-insensitively
    const questions = await AssessmentQuestion.find({
      skill: { $regex: new RegExp(`^${skill.replace('-', ' ')}$`, 'i') },
    }).select('-correctOptionId -explanation');

    if (!questions || questions.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No assessment questions found for skill "${skill}".`,
      });
    }

    res.status(200).json({
      success: true,
      skill,
      totalQuestions: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit skill assessment answers, evaluate score, update SkillProfile and SkillGapReport
// @route   POST /api/assessments/submit
// @access  Private
const submitAssessment = async (req, res, next) => {
  try {
    const { skill, answers, timeSpentSeconds } = req.body;

    if (!skill || !answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide skill and an array of answers [{ questionId, selectedOptionId }].',
      });
    }

    const questionIds = answers.map((a) => a.questionId);
    const questions = await AssessmentQuestion.find({ _id: { $in: questionIds } });
    const questionMap = new Map();
    questions.forEach((q) => questionMap.set(q._id.toString(), q));

    let correctCount = 0;
    const evaluatedAnswers = [];
    const weakTopicsSet = new Set();
    const strongTopicsSet = new Set();

    answers.forEach((ans) => {
      const q = questionMap.get(ans.questionId.toString());
      if (q) {
        const isCorrect = q.correctOptionId === ans.selectedOptionId;
        if (isCorrect) {
          correctCount++;
          strongTopicsSet.add(q.topic);
        } else {
          weakTopicsSet.add(q.topic);
        }

        evaluatedAnswers.push({
          questionId: q._id,
          questionText: q.question,
          selectedOptionId: ans.selectedOptionId,
          correctOptionId: q.correctOptionId,
          isCorrect,
          topic: q.topic,
          explanation: q.explanation,
        });
      }
    });

    const totalQuestions = answers.length;
    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
    const proficiencyLevel = getProficiencyLevel(scorePercentage);
    const weakTopics = Array.from(weakTopicsSet);
    const strongTopics = Array.from(strongTopicsSet);

    // Save Attempt
    const attempt = await AssessmentAttempt.create({
      student: req.user._id,
      skill,
      totalQuestions,
      correctCount,
      scorePercentage,
      proficiencyLevel,
      answers: evaluatedAnswers,
      weakTopics,
      strongTopics,
      timeSpentSeconds: timeSpentSeconds || 0,
      feedback:
        scorePercentage >= 70
          ? `Great job! You demonstrated strong proficiency in ${skill}.`
          : `You scored ${scorePercentage}%. Review ${weakTopics.join(', ') || 'core principles'} to strengthen this skill.`,
    });

    // Update SkillProfile
    let skillProfile = await SkillProfile.findOne({ student: req.user._id });
    if (!skillProfile) {
      skillProfile = new SkillProfile({ student: req.user._id, skills: [] });
    }

    const existingSkillIndex = skillProfile.skills.findIndex(
      (s) => s.skillName.toLowerCase() === skill.toLowerCase()
    );

    if (existingSkillIndex >= 0) {
      skillProfile.skills[existingSkillIndex].scorePercentage = scorePercentage;
      skillProfile.skills[existingSkillIndex].proficiencyLevel = proficiencyLevel;
      skillProfile.skills[existingSkillIndex].assessmentCount += 1;
      skillProfile.skills[existingSkillIndex].lastAssessedAt = new Date();
      skillProfile.skills[existingSkillIndex].strongTopics = strongTopics;
      skillProfile.skills[existingSkillIndex].weakTopics = weakTopics;
    } else {
      skillProfile.skills.push({
        skillName: skill,
        scorePercentage,
        proficiencyLevel,
        assessmentCount: 1,
        lastAssessedAt: new Date(),
        strongTopics,
        weakTopics,
      });
    }

    await skillProfile.save();

    // If student has a selected career, trigger automatic gap update and roadmap alignment
    const studentProfile = await StudentProfile.findOne({ student: req.user._id });
    let updatedGapReport = null;
    let updatedRoadmap = null;

    if (studentProfile && studentProfile.targetCareer) {
      updatedGapReport = await calculateSkillGapAnalysis(req.user._id, studentProfile.targetCareer);
      updatedRoadmap = await generatePersonalizedRoadmap(req.user._id, studentProfile.targetCareer);
    }

    res.status(200).json({
      success: true,
      message: `Assessment submitted. Your ${skill} proficiency is ${proficiencyLevel} (${scorePercentage}%).`,
      data: {
        attemptId: attempt._id,
        skill,
        scorePercentage,
        proficiencyLevel,
        correctCount,
        totalQuestions,
        weakTopics,
        strongTopics,
        gapReport: updatedGapReport,
        roadmap: updatedRoadmap,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assessment history for logged in student
// @route   GET /api/assessments/results
// @access  Private
const getAssessmentHistory = async (req, res, next) => {
  try {
    const attempts = await AssessmentAttempt.find({ student: req.user._id })
      .select('-answers')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: attempts.length,
      data: attempts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed attempt result by ID
// @route   GET /api/assessments/results/:attemptId
// @access  Private
const getAssessmentAttemptDetail = async (req, res, next) => {
  try {
    const attempt = await AssessmentAttempt.findOne({
      _id: req.params.attemptId,
      student: req.user._id,
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Assessment attempt record not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: attempt,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssessmentSkills,
  getAssessmentQuestions,
  submitAssessment,
  getAssessmentHistory,
  getAssessmentAttemptDetail,
};

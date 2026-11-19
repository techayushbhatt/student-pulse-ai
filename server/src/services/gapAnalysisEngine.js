const CareerPath = require('../models/CareerPath');
const SkillProfile = require('../models/SkillProfile');
const LearningRoadmap = require('../models/LearningRoadmap');
const SkillGapReport = require('../models/SkillGapReport');
const StudentProfile = require('../models/StudentProfile');

/**
 * Maps score percentage to structured proficiency level
 */
const getProficiencyLevel = (score) => {
  if (score >= 85) return 'Expert';
  if (score >= 70) return 'Advanced';
  if (score >= 50) return 'Intermediate';
  if (score >= 30) return 'Beginner';
  return 'Novice';
};

/**
 * Calculates Skill Gap Analysis and Explainable Career Readiness Score
 */
const calculateSkillGapAnalysis = async (studentId, careerId) => {
  const career = await CareerPath.findById(careerId);
  if (!career) {
    throw new Error('Career path not found');
  }

  // Retrieve student's assessed skill profile
  const skillProfile = await SkillProfile.findOne({ student: studentId });
  const studentSkillsMap = new Map();

  if (skillProfile && skillProfile.skills) {
    skillProfile.skills.forEach((s) => {
      studentSkillsMap.set(s.skillName.toLowerCase(), s);
    });
  }

  // Retrieve student's roadmap progress
  const activeRoadmap = await LearningRoadmap.findOne({
    student: studentId,
    career: careerId,
    isActive: true,
  });

  const roadmapProgress = activeRoadmap ? activeRoadmap.progressPercentage : 0;

  const gaps = [];
  let totalWeightedMatch = 0;
  let totalWeights = 0;
  let assessedMandatoryCount = 0;
  let totalMandatoryCount = 0;
  let strongCount = 0;
  let partialCount = 0;
  let missingCount = 0;

  career.requiredSkills.forEach((req) => {
    const skillKey = req.skillName.toLowerCase();
    const studentSkill = studentSkillsMap.get(skillKey);
    const weight = req.weight || 3;
    totalWeights += weight;

    if (req.isMandatory) {
      totalMandatoryCount++;
    }

    if (!studentSkill) {
      // Missing skill
      missingCount++;
      gaps.push({
        skillName: req.skillName,
        requiredLevel: req.requiredProficiency,
        requiredScore: req.requiredScore,
        currentLevel: 'Unassessed',
        currentScore: 0,
        gapScore: req.requiredScore,
        status: 'missing',
        priority: req.isMandatory ? 'High' : 'Medium',
        weight: weight,
        isMandatory: req.isMandatory,
        recommendation: `Take the ${req.skillName} technical assessment to baseline your current knowledge.`,
      });
    } else {
      const currentScore = studentSkill.scorePercentage || 0;
      const currentLevel = studentSkill.proficiencyLevel || getProficiencyLevel(currentScore);
      const gapScore = Math.max(0, req.requiredScore - currentScore);

      if (req.isMandatory) {
        assessedMandatoryCount++;
      }

      // Calculate score attainment clamped between 0 and 1
      const attainment = Math.min(1.0, currentScore / req.requiredScore);
      totalWeightedMatch += attainment * weight;

      if (currentScore >= req.requiredScore) {
        strongCount++;
        gaps.push({
          skillName: req.skillName,
          requiredLevel: req.requiredProficiency,
          requiredScore: req.requiredScore,
          currentLevel: currentLevel,
          currentScore: currentScore,
          gapScore: 0,
          status: 'strong',
          priority: 'Low',
          weight: weight,
          isMandatory: req.isMandatory,
          recommendation: `Proficiency benchmark achieved (${currentScore}% vs ${req.requiredScore}% required). Maintain skills with hands-on practice.`,
        });
      } else {
        partialCount++;
        const priority = gapScore > 25 || req.isMandatory ? 'High' : 'Medium';
        gaps.push({
          skillName: req.skillName,
          requiredLevel: req.requiredProficiency,
          requiredScore: req.requiredScore,
          currentLevel: currentLevel,
          currentScore: currentScore,
          gapScore: gapScore,
          status: 'partial',
          priority: priority,
          weight: weight,
          isMandatory: req.isMandatory,
          recommendation: `Skill deficit of ${gapScore}%. Prioritize targeted review of weak topics (${studentSkill.weakTopics?.join(', ') || 'core principles'}).`,
        });
      }
    }
  });

  // Calculate metrics
  const skillCoverage = totalMandatoryCount > 0 ? Math.round((assessedMandatoryCount / totalMandatoryCount) * 100) : 0;
  const proficiencyMatch = totalWeights > 0 ? Math.round((totalWeightedMatch / totalWeights) * 100) : 0;

  /**
   * Explainable Career Readiness Score formula:
   * 40% Proficiency Match + 35% Mandatory Skill Coverage + 25% Learning Roadmap Execution
   */
  let overallReadinessScore = Math.round(
    proficiencyMatch * 0.4 + skillCoverage * 0.35 + roadmapProgress * 0.25
  );
  overallReadinessScore = Math.min(100, Math.max(0, overallReadinessScore));

  let readinessLevel = 'Beginning Preparation';
  if (overallReadinessScore >= 85) readinessLevel = 'Industry Ready & Placement Qualified';
  else if (overallReadinessScore >= 65) readinessLevel = 'Proficient & Interview Ready';
  else if (overallReadinessScore >= 40) readinessLevel = 'Developing Competencies';

  // Sort gaps by Priority: High -> Medium -> Low, then by gapScore descending
  const priorityOrder = { High: 3, Medium: 2, Low: 1 };
  gaps.sort((a, b) => {
    if (priorityOrder[b.priority] !== priorityOrder[a.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return b.gapScore - a.gapScore;
  });

  // Save / Update SkillGapReport record
  const report = await SkillGapReport.findOneAndUpdate(
    { student: studentId, career: careerId },
    {
      student: studentId,
      career: careerId,
      careerTitle: career.title,
      overallReadinessScore,
      readinessLevel,
      readinessBreakdown: {
        skillCoverage,
        proficiencyMatch,
        roadmapProgress,
      },
      gaps,
      strongSkillsCount: strongCount,
      partialSkillsCount: partialCount,
      missingSkillsCount: missingCount,
      calculatedAt: new Date(),
    },
    { new: true, upsert: true }
  );

  // Sync readiness score back to StudentProfile
  await StudentProfile.findOneAndUpdate(
    { student: studentId },
    {
      targetCareer: careerId,
      targetCareerTitle: career.title,
      targetCareerSlug: career.slug,
      readinessScore: overallReadinessScore,
    }
  );

  return report;
};

module.exports = { calculateSkillGapAnalysis, getProficiencyLevel };

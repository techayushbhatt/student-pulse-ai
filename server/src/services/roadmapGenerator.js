const CareerPath = require('../models/CareerPath');
const LearningRoadmap = require('../models/LearningRoadmap');
const { calculateSkillGapAnalysis } = require('./gapAnalysisEngine');
const { STUDY_MATERIAL_CATALOG, getStudyCatalogMap } = require('./studyMaterialCatalog');

/**
 * Generates or regenerates a personalized learning roadmap based on student's current skill gaps
 */
const generatePersonalizedRoadmap = async (studentId, careerId) => {
  const gapReport = await calculateSkillGapAnalysis(studentId, careerId);
  const career = await CareerPath.findById(careerId);
  const catalogMap = getStudyCatalogMap();

  const missingSkills = gapReport.gaps.filter((g) => g.status === 'missing');
  const partialSkills = gapReport.gaps.filter((g) => g.status === 'partial');

  const buildResourcesForSkill = (skillName) => {
    const entry = catalogMap.get((skillName || '').toLowerCase());
    if (!entry) return [];
    const topicYt = (entry.topics || []).slice(0, 2).map((t) => ({
      title: t.youtubeTitle,
      url: t.youtubeUrl,
      platform: 'YouTube Topic Lecture',
      resourceType: 'YouTube Video',
      isFree: true,
    }));
    return [...entry.resources, ...topicYt];
  };

  const phases = [];

  // ==================== PHASE 1: Priority Skill Gaps & Fundamentals ====================
  const phase1Tasks = [];
  const prioritySkillsToTarget = [...missingSkills, ...partialSkills].slice(0, 3);

  if (prioritySkillsToTarget.length > 0) {
    prioritySkillsToTarget.forEach((gap) => {
      const lib = catalogMap.get(gap.skillName.toLowerCase());
      const combinedResources = buildResourcesForSkill(gap.skillName);
      const primaryRes = combinedResources[0] || {
        title: `${gap.skillName} Core Concepts & Tutorial`,
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(gap.skillName + ' full tutorial')}`,
        platform: 'YouTube',
        resourceType: 'YouTube Video',
      };

      phase1Tasks.push({
        title: `Master ${gap.skillName} Fundamentals`,
        description: `Targeting priority gap in ${gap.skillName}. Current score: ${gap.currentScore}%, Target: ${gap.requiredScore}%.`,
        skillTarget: gap.skillName,
        resourceType: primaryRes.resourceType.includes('YouTube') ? 'Video' : 'Documentation',
        resourceUrl: primaryRes.url,
        resources: combinedResources.length > 0 ? combinedResources : [primaryRes],
        studyStrategy: lib?.studyStrategy || `Study ${gap.skillName} fundamentals step by step and build small code snippets.`,
        milestoneTarget: lib?.milestoneTarget || '8–10 hours study + pass skill assessment >= 70%',
        estimatedHours: 8,
        isCompleted: false,
      });
    });
  } else {
    phase1Tasks.push({
      title: 'Review Advanced Architecture & Clean Design Patterns',
      description: 'Strengthen existing competencies with SOLID principles, modular patterns, and performance tuning.',
      skillTarget: career.requiredSkills[0]?.skillName || 'General',
      resourceType: 'Documentation',
      resourceUrl: 'https://refactoring.guru/design-patterns',
      resources: [
        { title: 'Refactoring Guru — Design Patterns', url: 'https://refactoring.guru/design-patterns', platform: 'Refactoring Guru', resourceType: 'Website', isFree: true },
        { title: 'Design Patterns Explained (YouTube)', url: 'https://www.youtube.com/results?search_query=software+design+patterns+explained', platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
        { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', platform: 'GitHub', resourceType: 'Website', isFree: true },
      ],
      studyStrategy: 'Read 1 pattern per day and refactor an existing project module using it.',
      milestoneTarget: '5–6 hours + implement 2 design patterns in a real repo',
      estimatedHours: 6,
      isCompleted: false,
    });
  }

  phases.push({
    phaseNumber: 1,
    name: 'Foundation & Priority Deficit Resolution',
    description: `Eliminate primary skill gaps identified for ${career.title} using structured YouTube playlists, quick study notes, and official docs.`,
    durationWeeks: 2,
    targetSkills: prioritySkillsToTarget.map((g) => g.skillName),
    tasks: phase1Tasks,
  });

  // ==================== PHASE 2: Core Specialization & Hands-on Practice ====================
  const phase2Tasks = [];
  const secondarySkills = [...partialSkills, ...missingSkills].slice(3, 6);
  const skillsForPhase2 = secondarySkills.length > 0 ? secondarySkills : gapReport.gaps.slice(0, 2);

  skillsForPhase2.forEach((gap) => {
    const lib = catalogMap.get(gap.skillName.toLowerCase());
    const combinedResources = buildResourcesForSkill(gap.skillName);
    const practiceRes = combinedResources[combinedResources.length - 1] || {
      title: `${gap.skillName} Applied Practice`,
      url: 'https://www.freecodecamp.org/',
      platform: 'freeCodeCamp',
      resourceType: 'Course',
    };

    phase2Tasks.push({
      title: `Hands-on Lab: ${gap.skillName} Applied Practice`,
      description: `Apply ${gap.skillName} in practical exercises and mini-projects to hit target benchmark (${gap.requiredScore}%).`,
      skillTarget: gap.skillName,
      resourceType: 'Hands-on Lab',
      resourceUrl: practiceRes.url,
      resources: combinedResources.length > 0 ? combinedResources : [practiceRes],
      studyStrategy: lib?.studyStrategy || `Build 2 focused mini-features practicing ${gap.skillName}.`,
      milestoneTarget: lib?.milestoneTarget || '10 hours hands-on exercises',
      estimatedHours: 8,
      isCompleted: false,
    });
  });

  const dsaLib = catalogMap.get('problem solving');
  phase2Tasks.push({
    title: 'Algorithmic Problem Solving & DSA Drills',
    description: 'Solve 15 curated interview problems focusing on arrays, hashing, two pointers, and time-complexity optimization.',
    skillTarget: 'Problem Solving',
    resourceType: 'Coding Challenge',
    resourceUrl: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/',
    resources: buildResourcesForSkill('Problem Solving'),
    studyStrategy: dsaLib?.studyStrategy || 'Practice core algorithmic patterns cleanly.',
    milestoneTarget: '15 solved coding problems across Easy & Medium tiers',
    estimatedHours: 8,
    isCompleted: false,
  });

  phases.push({
    phaseNumber: 2,
    name: 'Core Specialization & Coding Practice',
    description: `Deepen practical execution through hands-on platforms and YouTube guided builds matching ${career.title}.`,
    durationWeeks: 3,
    targetSkills: skillsForPhase2.map((s) => s.skillName),
    tasks: phase2Tasks,
  });

  // ==================== PHASE 3: Capstone Industry Project ====================
  const phase3Tasks = [
    {
      title: `Build End-to-End ${career.title} Capstone Project`,
      description: `Architect a portfolio-grade application with JWT auth, clean database design, and responsive UI for ${career.title}.`,
      skillTarget: career.title,
      resourceType: 'Project',
      resourceUrl: 'https://www.youtube.com/@freecodecamp',
      resources: [
        { title: 'freeCodeCamp Full Stack Project Tutorials (YouTube)', url: 'https://www.youtube.com/@freecodecamp', platform: 'YouTube (freeCodeCamp)', resourceType: 'YouTube Channel', isFree: true },
        { title: 'Traversy Media Full Stack Builds (YouTube)', url: 'https://www.youtube.com/@TraversyMedia', platform: 'YouTube (Traversy Media)', resourceType: 'YouTube Channel', isFree: true },
        { title: `Build ${career.title} Project Tutorial (YouTube)`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(career.title + ' full project tutorial')}`, platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
        { title: 'Render Free Cloud Deployment Docs', url: 'https://render.com/docs', platform: 'Render', resourceType: 'Documentation', isFree: true },
      ],
      studyStrategy: 'Plan ER diagram & API endpoints first, build MVP in 5 days, add error handling & deploy live.',
      milestoneTarget: '1 deployed GitHub project with live URL & README screenshots',
      estimatedHours: 16,
      isCompleted: false,
    },
    {
      title: 'Database Optimization & API Security Hardening',
      description: 'Add compound indexes, input validation, rate limiting, and clean error handling to your capstone.',
      skillTarget: 'Database Management',
      resourceType: 'Hands-on Lab',
      resourceUrl: 'https://use-the-index-luke.com/',
      resources: buildResourcesForSkill('Database Management'),
      studyStrategy: catalogMap.get('database management')?.studyStrategy || '',
      milestoneTarget: 'Verify query plans & pass security checklist',
      estimatedHours: 5,
      isCompleted: false,
    },
  ];

  phases.push({
    phaseNumber: 3,
    name: 'Industry Capstone & Real-World Engineering',
    description: 'Combine all target skills into a verifiable deployed portfolio project for technical recruiters.',
    durationWeeks: 3,
    targetSkills: [career.title, 'Database Management'],
    tasks: phase3Tasks,
  });

  // ==================== PHASE 4: Placement Prep & AI Mock Interviews ====================
  const phase4Tasks = [
    {
      title: `${career.title} Technical & HR Mock Interviews`,
      description: `Practice ${career.typicalInterviewTopics?.join(', ') || 'core concepts'} along with HR STAR-method behavioral answers.`,
      skillTarget: 'Problem Solving',
      resourceType: 'Coding Challenge',
      resourceUrl: 'https://www.interviewbit.com/technical-interview-questions/',
      resources: [
        { title: 'Jeff Su — Behavioral Interview STAR Method (YouTube)', url: 'https://www.youtube.com/@JeffSu', platform: 'YouTube (Jeff Su)', resourceType: 'YouTube Channel', isFree: true },
        { title: `${career.title} Interview Questions & Answers (YouTube)`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(career.title + ' interview questions and answers')}`, platform: 'YouTube', resourceType: 'YouTube Video', isFree: true },
        { title: 'InterviewBit Technical Questions Hub', url: 'https://www.interviewbit.com/technical-interview-questions/', platform: 'InterviewBit', resourceType: 'Website', isFree: true },
        { title: 'GeeksforGeeks Interview Preparation Guide', url: 'https://www.geeksforgeeks.org/company-interview-corner/', platform: 'GeeksforGeeks', resourceType: 'Website', isFree: true },
      ],
      studyStrategy: 'Complete at least 3 Technical + HR Mock Interviews inside StudentPulse AI Mock Interview module.',
      milestoneTarget: 'Achieve >= 75% score in AI Mock Interview & 80%+ ATS Resume Match',
      estimatedHours: 6,
      isCompleted: false,
    },
  ];

  phases.push({
    phaseNumber: 4,
    name: 'MCA Placement & Interview Qualification',
    description: 'Final placement sprint: mock interviews, ATS resume optimization, and live job applications.',
    durationWeeks: 2,
    targetSkills: ['Career Readiness', 'Problem Solving'],
    tasks: phase4Tasks,
  });

  let totalTasks = 0;
  phases.forEach((p) => {
    totalTasks += p.tasks.length;
  });

  await LearningRoadmap.updateMany({ student: studentId, career: careerId }, { isActive: false });

  const newRoadmap = await LearningRoadmap.create({
    student: studentId,
    career: careerId,
    careerTitle: career.title,
    title: `Personalized ${career.title} Course & Learning Roadmap`,
    totalTasks,
    completedTasks: 0,
    progressPercentage: 0,
    estimatedWeeks: 10,
    phases,
    isActive: true,
  });

  return newRoadmap;
};

const getCuratedResourcesCatalog = () => STUDY_MATERIAL_CATALOG;

module.exports = { generatePersonalizedRoadmap, getCuratedResourcesCatalog };

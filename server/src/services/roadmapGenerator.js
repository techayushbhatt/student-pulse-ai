const CareerPath = require('../models/CareerPath');
const LearningRoadmap = require('../models/LearningRoadmap');
const { calculateSkillGapAnalysis } = require('./gapAnalysisEngine');

/**
 * Resource database mapped by skill
 */
const skillResourceLibrary = {
  javascript: {
    foundation: { title: 'MDN JavaScript Guide & Modern ES6+', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'Documentation' },
    handsOn: { title: 'JavaScript.info: Deep Dive into Closures & Event Loop', url: 'https://javascript.info/', type: 'Course' },
    project: { title: 'Build a Full-Featured Interactive Task Planner with Vanilla JS', url: 'https://github.com/topics/javascript-project', type: 'Project' },
  },
  react: {
    foundation: { title: 'Official React Documentation: Describing the UI & Managing State', url: 'https://react.dev/learn', type: 'Documentation' },
    handsOn: { title: 'React Hooks in Depth (useEffect, useCallback, useMemo)', url: 'https://react.dev/reference/react', type: 'Hands-on Lab' },
    project: { title: 'Build an E-Commerce Cart with React Context & Custom Hooks', url: 'https://github.com/topics/react-project', type: 'Project' },
  },
  html: {
    foundation: { title: 'MDN Semantic HTML5 Elements & Accessibility (a11y)', url: 'https://developer.mozilla.org/en-US/docs/Learn/HTML', type: 'Documentation' },
    handsOn: { title: 'FreeCodeCamp Responsive Web Design Certification', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', type: 'Course' },
    project: { title: 'Accessible Semantic Portfolio Site with HTML5 & Microdata', url: 'https://web.dev/learn/html/', type: 'Project' },
  },
  css: {
    foundation: { title: 'CSS Tricks: Complete Guide to Flexbox & CSS Grid', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/', type: 'Documentation' },
    handsOn: { title: 'Tailwind CSS Official Documentation & Utility Best Practices', url: 'https://tailwindcss.com/docs', type: 'Documentation' },
    project: { title: 'Responsive SaaS Dashboard Layout with CSS Grid and Modern Animations', url: 'https://github.com/topics/css-grid', type: 'Project' },
  },
  sql: {
    foundation: { title: 'PostgreSQL Tutorial: Queries, Joins, Group By & Subqueries', url: 'https://www.postgresqltutorial.com/', type: 'Documentation' },
    handsOn: { title: 'LeetCode 50 SQL Study Plan (Joins, Window Functions & CTEs)', url: 'https://leetcode.com/studyplan/top-sql-50/', type: 'Coding Challenge' },
    project: { title: 'Design a Multi-tenant Database Schema with Complex Indexing', url: 'https://use-the-index-luke.com/', type: 'Hands-on Lab' },
  },
  'database management': {
    foundation: { title: 'Database Systems Design: Normalization (1NF to BCNF) & ACID Transactions', url: 'https://en.wikipedia.org/wiki/Database_normalization', type: 'Documentation' },
    handsOn: { title: 'MongoDB University: Data Modeling & Aggregation Pipelines', url: 'https://learn.mongodb.com/', type: 'Course' },
    project: { title: 'Implement Optimistic Concurrency Control and Index Optimization', url: 'https://www.mongodb.com/docs/manual/indexes/', type: 'Hands-on Lab' },
  },
  'data structures': {
    foundation: { title: 'GeeksforGeeks Data Structures Masterclass: Arrays, Stacks, Queues, Trees', url: 'https://www.geeksforgeeks.org/data-structures/', type: 'Course' },
    handsOn: { title: 'NeetCode 150 Core Data Structures & Algorithms Practice', url: 'https://neetcode.io/practice', type: 'Coding Challenge' },
    project: { title: 'Implement Balanced Binary Search Tree (AVL) with Tree Traversal', url: 'https://visualgo.net/en/bst', type: 'Hands-on Lab' },
  },
  'problem solving': {
    foundation: { title: 'Algorithmic Problem Solving Techniques (Two Pointers, Sliding Window, DP)', url: 'https://leetcode.com/explore/', type: 'Course' },
    handsOn: { title: 'HackerRank Problem Solving Intermediate Assessment', url: 'https://www.hackerrank.com/domains/algorithms', type: 'Coding Challenge' },
    project: { title: 'MCA Technical Mock Interview Simulation: System Design & Time-Complexity', url: 'https://github.com/donnemartin/system-design-primer', type: 'Hands-on Lab' },
  },
  java: {
    foundation: { title: 'Oracle Java Documentation: OOP, Generics & Collections Framework', url: 'https://docs.oracle.com/en/java/', type: 'Documentation' },
    handsOn: { title: 'Spring Boot 3 REST API Development & Hibernate ORM', url: 'https://spring.io/guides', type: 'Course' },
    project: { title: 'Build a Distributed Banking REST API with Spring Boot & JWT Security', url: 'https://github.com/topics/spring-boot-project', type: 'Project' },
  },
  python: {
    foundation: { title: 'Official Python 3 Documentation & Advanced Data Structures', url: 'https://docs.python.org/3/tutorial/', type: 'Documentation' },
    handsOn: { title: 'FastAPI / Django REST Framework Mastery & AsyncIO', url: 'https://fastapi.tiangolo.com/tutorial/', type: 'Course' },
    project: { title: 'Build an Automated Data Extraction & ETL Pipeline with Pandas & SQLite', url: 'https://pandas.pydata.org/docs/', type: 'Project' },
  },
};

/**
 * Generates or regenerates a personalized learning roadmap based on student's current skill gaps
 */
const generatePersonalizedRoadmap = async (studentId, careerId) => {
  // Compute latest skill gap report
  const gapReport = await calculateSkillGapAnalysis(studentId, careerId);
  const career = await CareerPath.findById(careerId);

  // Group skills by their status
  const missingSkills = gapReport.gaps.filter((g) => g.status === 'missing');
  const partialSkills = gapReport.gaps.filter((g) => g.status === 'partial');
  const strongSkills = gapReport.gaps.filter((g) => g.status === 'strong');

  const phases = [];

  // ==================== PHASE 1: Priority Skill Gaps & Fundamentals ====================
  const phase1Tasks = [];
  const prioritySkillsToTarget = [...missingSkills, ...partialSkills].slice(0, 3);

  if (prioritySkillsToTarget.length > 0) {
    prioritySkillsToTarget.forEach((gap) => {
      const skillKey = gap.skillName.toLowerCase();
      const res = skillResourceLibrary[skillKey]?.foundation || {
        title: `${gap.skillName} Core Concepts & Tutorial`,
        url: 'https://developer.mozilla.org/',
        type: 'Documentation',
      };

      phase1Tasks.push({
        title: `Master ${gap.skillName} Fundamentals`,
        description: `Targeting priority gap in ${gap.skillName}. Current score: ${gap.currentScore}%, Target: ${gap.requiredScore}%. Focus on key terminology, architecture, and syntax fundamentals.`,
        skillTarget: gap.skillName,
        resourceType: res.type,
        resourceUrl: res.url,
        estimatedHours: 6,
        isCompleted: false,
      });
    });
  } else {
    // If student has no critical missing skills in top 3
    phase1Tasks.push({
      title: 'Review Advanced Language Specifications & Design Patterns',
      description: 'Strengthen existing competencies with modern architecture patterns, DRY principles, and clean code conventions.',
      skillTarget: career.requiredSkills[0]?.skillName || 'General',
      resourceType: 'Documentation',
      resourceUrl: 'https://refactoring.guru/design-patterns',
      estimatedHours: 5,
      isCompleted: false,
    });
  }

  phases.push({
    phaseNumber: 1,
    name: 'Foundation & Priority Deficit Resolution',
    description: `Eliminate primary skill gaps identified for ${career.title}. Focus on building baseline proficiency in mandatory technical requirements.`,
    durationWeeks: 2,
    targetSkills: prioritySkillsToTarget.map((g) => g.skillName),
    tasks: phase1Tasks,
  });

  // ==================== PHASE 2: Core Specialization & Hands-on Lab ====================
  const phase2Tasks = [];
  const secondarySkills = [...partialSkills, ...missingSkills].slice(3, 6);
  const skillsForPhase2 = secondarySkills.length > 0 ? secondarySkills : gapReport.gaps.slice(0, 2);

  skillsForPhase2.forEach((gap) => {
    const skillKey = gap.skillName.toLowerCase();
    const res = skillResourceLibrary[skillKey]?.handsOn || {
      title: `${gap.skillName} Interactive Practice Labs`,
      url: 'https://www.freecodecamp.org/',
      type: 'Hands-on Lab',
    };

    phase2Tasks.push({
      title: `Hands-on Lab: ${gap.skillName} Applied Exercises`,
      description: `Complete practical challenges and build intermediate features with ${gap.skillName} to satisfy target benchmark of ${gap.requiredScore}%.`,
      skillTarget: gap.skillName,
      resourceType: res.type,
      resourceUrl: res.url,
      estimatedHours: 8,
      isCompleted: false,
    });
  });

  // Add algorithmic problem solving task
  phase2Tasks.push({
    title: 'Algorithmic Problem Solving & Data Structure Drills',
    description: 'Solve 15 target interview problems focusing on arrays, two pointers, hashing, and time-complexity optimization.',
    skillTarget: 'Problem Solving',
    resourceType: 'Coding Challenge',
    resourceUrl: 'https://leetcode.com/problemset/all/',
    estimatedHours: 6,
    isCompleted: false,
  });

  phases.push({
    phaseNumber: 2,
    name: 'Core Specialization & Framework Mastery',
    description: `Deepen practical execution through targeted hands-on labs and coding exercises matching ${career.title} expectations.`,
    durationWeeks: 3,
    targetSkills: skillsForPhase2.map((s) => s.skillName),
    tasks: phase2Tasks,
  });

  // ==================== PHASE 3: Capstone Industry Project ====================
  const phase3Tasks = [
    {
      title: `Build End-to-End ${career.title} Capstone Project`,
      description: `Architect and implement a production-quality application featuring authentication, real database schema design, and seamless user experience for your target role (${career.title}).`,
      skillTarget: career.title,
      resourceType: 'Project',
      resourceUrl: 'https://github.com/',
      estimatedHours: 16,
      isCompleted: false,
    },
    {
      title: 'Database Schema Optimization & Performance Indexing',
      description: 'Audit query execution plans (EXPLAIN), implement compound indexes, and ensure relational normalization or document aggregation efficiency.',
      skillTarget: 'Database Management',
      resourceType: 'Hands-on Lab',
      resourceUrl: 'https://use-the-index-luke.com/',
      estimatedHours: 5,
      isCompleted: false,
    },
    {
      title: 'Deploy to Cloud Infrastructure with CI/CD',
      description: 'Configure automated deployments using platforms like Vercel, Render, or Railway with secure environment variables and health check routes.',
      skillTarget: 'DevOps / Deployment',
      resourceType: 'Documentation',
      resourceUrl: 'https://render.com/docs',
      estimatedHours: 4,
      isCompleted: false,
    },
  ];

  phases.push({
    phaseNumber: 3,
    name: 'Industry Capstone & Real-World Engineering',
    description: 'Integrate multi-tier skills into a showcase portfolio project demonstrating real-world software engineering capabilities to employers.',
    durationWeeks: 3,
    targetSkills: [career.title, 'Database Management'],
    tasks: phase3Tasks,
  });

  // ==================== PHASE 4: Placement Preparation & Mock Interviews ====================
  const phase4Tasks = [
    {
      title: `${career.title} Technical Mock Interview Preparation`,
      description: `Review commonly asked interview questions for ${career.title}: ${career.typicalInterviewTopics?.join(', ') || 'Core concepts'}. Practice whiteboarding system design and algorithmic edge cases.`,
      skillTarget: 'Problem Solving',
      resourceType: 'Coding Challenge',
      resourceUrl: 'https://github.com/viruch/interview-questions',
      estimatedHours: 6,
      isCompleted: false,
    },
    {
      title: 'Resume & Portfolio Technical Optimization',
      description: 'Format your MCA resume to showcase your StudentPulse AI skill gap closure, capstone project architecture, and verified assessment scores.',
      skillTarget: 'Career Readiness',
      resourceType: 'Documentation',
      resourceUrl: 'https://www.careercup.com/',
      estimatedHours: 3,
      isCompleted: false,
    },
  ];

  phases.push({
    phaseNumber: 4,
    name: 'MCA Placement & Interview Qualification',
    description: 'Final polishing phase focusing on campus placement assessments, live technical interviews, and resume competency presentation.',
    durationWeeks: 2,
    targetSkills: ['Career Readiness', 'Problem Solving'],
    tasks: phase4Tasks,
  });

  // Calculate total tasks count
  let totalTasks = 0;
  phases.forEach((p) => {
    totalTasks += p.tasks.length;
  });

  // Deactivate any previous active roadmap for this career to ensure consistency
  await LearningRoadmap.updateMany(
    { student: studentId, career: careerId },
    { isActive: false }
  );

  // Create and save new active roadmap
  const newRoadmap = await LearningRoadmap.create({
    student: studentId,
    career: careerId,
    careerTitle: career.title,
    title: `Personalized ${career.title} Career Readiness Path`,
    totalTasks,
    completedTasks: 0,
    progressPercentage: 0,
    estimatedWeeks: 10,
    phases,
    isActive: true,
  });

  return newRoadmap;
};

module.exports = { generatePersonalizedRoadmap };

const CareerPath = require('../models/CareerPath');
const StudentProfile = require('../models/StudentProfile');
const { calculateSkillGapAnalysis } = require('../services/gapAnalysisEngine');
const { generatePersonalizedRoadmap } = require('../services/roadmapGenerator');
const { generateWithGemini } = require('../services/geminiClient');

const CORE_ASSESSED_SKILLS = [
  'HTML',
  'CSS',
  'JavaScript',
  'React',
  'Java',
  'Python',
  'SQL',
  'Database Management',
  'Data Structures',
  'Problem Solving',
];

const slugifyTitle = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `custom-career-${Date.now()}`;

const buildFallbackCustomCareerSpec = (title, focusArea = '') => {
  const combined = `${title} ${focusArea}`.toLowerCase();
  const skills = [];
  const pushSkill = (skillName, category, requiredScore, weight, description) => {
    if (!skills.some((s) => s.skillName === skillName)) {
      skills.push({
        skillName,
        category,
        requiredProficiency: requiredScore >= 75 ? 'Advanced' : 'Intermediate',
        requiredScore,
        weight,
        isMandatory: true,
        description,
      });
    }
  };

  if (/front|ui|ux|web|react|angular|vue|mobile|flutter|native/.test(combined)) {
    pushSkill('HTML', 'Frontend', 70, 4, 'Semantic markup & accessibility');
    pushSkill('CSS', 'Frontend', 70, 4, 'Responsive UI layouts & styling');
    pushSkill('JavaScript', 'Language', 75, 5, 'Core interactive frontend logic');
    pushSkill('React', 'Frontend', 75, 5, 'Component-based architecture & state');
  }
  if (/java|spring|android|enterprise|sap/.test(combined)) {
    pushSkill('Java', 'Language', 80, 5, 'OOP, collections & enterprise backend');
  }
  if (/python|ai|ml|data|machine|deep|nlp|llm|blockchain|security|cyber|cloud|devops|iot/.test(combined)) {
    pushSkill('Python', 'Language', 75, 5, 'Scripting, automation & core backend logic');
  }
  if (/sql|data|db|erp|sap|backend|api|cloud|full|blockchain|game/.test(combined)) {
    pushSkill('SQL', 'Database', 70, 4, 'Relational queries & reporting');
    pushSkill('Database Management', 'Database', 70, 4, 'Schema modeling, ACID & indexing');
  }
  if (/js|node|full|mern|blockchain|web3|game|api|sde/.test(combined)) {
    pushSkill('JavaScript', 'Language', 75, 5, 'Modern JS & server/client integration');
  }

  pushSkill('Data Structures', 'Computer Science', 70, 4, 'Arrays, trees, graphs & complexity');
  pushSkill('Problem Solving', 'Problem Solving', 75, 5, 'Debugging, system trade-offs & algorithmic thinking');

  if (skills.length < 4) {
    pushSkill('Python', 'Language', 70, 4, 'General-purpose engineering & scripting');
    pushSkill('SQL', 'Database', 70, 4, 'Structured data querying');
  }

  return {
    title: title.trim(),
    category: focusArea?.trim() || 'Custom Specialization',
    description: `Custom career pathway tailored for ${title.trim()}. Maps your assessed core skills, gap report, and personalized learning roadmap to this target role.`,
    demandLevel: 'High',
    salaryRange: '₹6 - ₹15 LPA (Industry Benchmark varies by specialization)',
    overview: `Student-defined career goal focused on ${title.trim()}${focusArea ? ` (${focusArea})` : ''}.`,
    popularFrameworks: focusArea
      ? focusArea.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5)
      : ['Core CS Fundamentals', 'Git', 'REST APIs', 'Problem Solving'],
    typicalInterviewTopics: [
      `${title.trim()} Architecture & Core Concepts`,
      'Data Structures & Problem Solving',
      'Database Design & Optimization',
      'Real-World Project Deep Dive',
    ],
    requiredSkills: skills,
  };
};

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

// @desc    Create (or reuse) any custom Career Goal with AI-mapped core skill benchmarks & set as active goal
// @route   POST /api/careers/custom
// @access  Private
const createCustomCareerGoal = async (req, res, next) => {
  try {
    const title = String(req.body?.title || '').trim();
    const focusArea = String(req.body?.focusArea || '').trim();

    if (title.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a career goal title (at least 3 characters).',
      });
    }

    const slug = slugifyTitle(title);
    let career = await CareerPath.findOne({ slug });

    if (!career) {
      let spec = null;

      if (process.env.GEMINI_API_KEY) {
        try {
          const prompt = `Create a structured tech career benchmark for "${title}"${focusArea ? ` (focus: ${focusArea})` : ''}.
Return ONLY valid JSON (no markdown) with:
{
  "category": "Short category like Cloud & DevOps, Web3 / Blockchain, Core SDE, Gaming, AI Engineering",
  "description": "2-sentence clear description of this role.",
  "demandLevel": "Moderate" | "High" | "Very High",
  "salaryRange": "Realistic entry-level India MCA benchmark like '₹6 - ₹15 LPA (Entry/Mid benchmark)'",
  "popularFrameworks": ["up to 5 relevant tools/frameworks"],
  "typicalInterviewTopics": ["up to 5 interview topics"],
  "requiredSkills": [
    {
      "skillName": "MUST be exact match from: ${CORE_ASSESSED_SKILLS.join(', ')}",
      "category": "Language | Frontend | Database | Computer Science | Problem Solving",
      "requiredProficiency": "Intermediate" | "Advanced",
      "requiredScore": 65-85,
      "weight": 3-5,
      "isMandatory": true,
      "description": "Short reason why this skill matters for ${title}"
    }
  ]
}
Include 4 to 6 unique skills in requiredSkills, using ONLY the exact allowed skillName values.`;

          const raw = await generateWithGemini({ prompt, timeoutMs: 10000 });
          const clean = String(raw).replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
          const parsed = JSON.parse(clean);
          const validSkills = (parsed.requiredSkills || []).filter((s) =>
            CORE_ASSESSED_SKILLS.includes(s.skillName)
          );

          if (parsed?.description && validSkills.length >= 3) {
            spec = {
              title,
              category: parsed.category || focusArea || 'Custom Specialization',
              description: parsed.description,
              demandLevel: ['Moderate', 'High', 'Very High'].includes(parsed.demandLevel) ? parsed.demandLevel : 'High',
              salaryRange: parsed.salaryRange || '₹6 - ₹15 LPA (Industry Benchmark)',
              overview: parsed.description,
              popularFrameworks: Array.isArray(parsed.popularFrameworks) ? parsed.popularFrameworks.slice(0, 5) : [],
              typicalInterviewTopics: Array.isArray(parsed.typicalInterviewTopics) ? parsed.typicalInterviewTopics.slice(0, 5) : [],
              requiredSkills: validSkills.map((s) => ({
                skillName: s.skillName,
                category: s.category || 'Core Technical',
                requiredProficiency: s.requiredProficiency === 'Advanced' ? 'Advanced' : 'Intermediate',
                requiredScore: Math.min(90, Math.max(55, Number(s.requiredScore) || 70)),
                weight: Math.min(5, Math.max(1, Number(s.weight) || 4)),
                isMandatory: s.isMandatory !== false,
                description: s.description || '',
              })),
            };
          }
        } catch (err) {
          console.warn('⚠️ Custom Career AI mapping fallback:', err.message);
        }
      }

      if (!spec) {
        spec = buildFallbackCustomCareerSpec(title, focusArea);
      }

      career = await CareerPath.create({
        slug,
        ...spec,
        isCustom: true,
      });
    }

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

    const gapReport = await calculateSkillGapAnalysis(req.user._id, career._id);
    const roadmap = await generatePersonalizedRoadmap(req.user._id, career._id);

    res.status(201).json({
      success: true,
      message: `Custom career goal "${career.title}" created & activated! Skill gaps and roadmap updated.`,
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

module.exports = { getAllCareers, getCareerById, selectCareerGoal, createCustomCareerGoal };

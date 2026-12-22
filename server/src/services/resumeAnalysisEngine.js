const path = require('path');
const pdfParseModule = require('pdf-parse');
const mammoth = require('mammoth');
const { createWorker } = require('tesseract.js');
const { callGemini } = require('./geminiClient');

// Comprehensive Technical Skills & Keywords Dictionary
const SKILL_PATTERNS = {
  javascript: {
    canonical: 'JavaScript',
    patterns: [/\bjavascript\b/i, /\bjs\b/i, /\bes6\b/i, /\becmascript\b/i, /\btypescript\b/i],
  },
  react: {
    canonical: 'React',
    patterns: [/\breact\b/i, /\breactjs\b/i, /\breact\.js\b/i, /\bredux\b/i, /\bnext\.?js\b/i, /\bjsx\b/i],
  },
  html: {
    canonical: 'HTML',
    patterns: [/\bhtml\b/i, /\bhtml5\b/i, /\bsemantic html\b/i],
  },
  css: {
    canonical: 'CSS',
    patterns: [/\bcss\b/i, /\bcss3\b/i, /\btailwind\b/i, /\bbootstrap\b/i, /\bflexbox\b/i, /\bgrid\b/i, /\bsass\b/i],
  },
  sql: {
    canonical: 'SQL',
    patterns: [/\bsql\b/i, /\bmysql\b/i, /\bpostgresql\b/i, /\bpostgres\b/i, /\bsqlite\b/i, /\boracle\b/i, /\bqueries\b/i, /\bjoins\b/i],
  },
  'database management': {
    canonical: 'Database Management',
    patterns: [/\bmongodb\b/i, /\bnosql\b/i, /\bdatabase\b/i, /\bmongoose\b/i, /\bnormalization\b/i, /\bacid\b/i, /\bindexing\b/i, /\bredis\b/i],
  },
  java: {
    canonical: 'Java',
    patterns: [/\bjava\b/i, /\bspring\b/i, /\bspring boot\b/i, /\bhibernate\b/i, /\bjpa\b/i, /\bjvm\b/i, /\bcollections framework\b/i],
  },
  python: {
    canonical: 'Python',
    patterns: [/\bpython\b/i, /\bdjango\b/i, /\bfastapi\b/i, /\bflask\b/i, /\bpandas\b/i, /\bnumpy\b/i, /\bscikit\b/i],
  },
  'data structures': {
    canonical: 'Data Structures',
    patterns: [/\bdata structures\b/i, /\bdsa\b/i, /\btrees?\b/i, /\bgraphs?\b/i, /\blinked lists?\b/i, /\bstacks?\b/i, /\bqueues?\b/i, /\bhash tables?\b/i],
  },
  'problem solving': {
    canonical: 'Problem Solving',
    patterns: [/\bproblem solving\b/i, /\balgorithms?\b/i, /\bleetcode\b/i, /\bhackerrank\b/i, /\bcompetitive programming\b/i, /\btime complexity\b/i],
  },
};

const BONUS_TOOL_PATTERNS = [
  { name: 'Git & GitHub', pattern: /\b(git|github|version control)\b/i },
  { name: 'REST APIs', pattern: /\b(rest|restful|api|endpoints)\b/i },
  { name: 'Node.js / Express', pattern: /\b(node|nodejs|node\.js|express|expressjs)\b/i },
  { name: 'Docker', pattern: /\bdocker\b/i },
  { name: 'AWS / Cloud', pattern: /\b(aws|amazon web services|ec2|s3|vercel|render|azure|gcp)\b/i },
  { name: 'CI/CD Pipelines', pattern: /\b(ci\/cd|github actions|jenkins)\b/i },
  { name: 'Unit Testing', pattern: /\b(testing|jest|mocha|junit|pytest)\b/i },
  { name: 'Microservices', pattern: /\bmicroservices?\b/i },
  { name: 'Postman', pattern: /\bpostman\b/i },
  { name: 'Linux / Bash', pattern: /\b(linux|ubuntu|bash|shell)\b/i },
];

const runOcrOnImageBuffer = async (imgBuffer) => {
  const worker = await createWorker('eng');
  try {
    const result = await worker.recognize(imgBuffer);
    return (result?.data?.text || '').trim();
  } finally {
    await worker.terminate().catch(() => {});
  }
};

/**
 * Extract plain text from uploaded PDF (text + automatic OCR fallback for scanned PDFs), DOCX, PNG/JPG image, or TXT buffer
 */
const extractTextFromUploadedFile = async (file) => {
  if (!file || !file.buffer) {
    throw new Error('No uploaded file buffer provided.');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();

  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext) || file.mimetype?.startsWith('image/')) {
    const ocrText = await runOcrOnImageBuffer(file.buffer);
    if (ocrText.length < 20) {
      throw new Error('Could not extract readable text from uploaded resume image. Please upload a clearer image or PDF.');
    }
    return ocrText;
  }

  if (ext === '.pdf' || file.mimetype === 'application/pdf') {
    let extracted = '';
    if (typeof pdfParseModule === 'function') {
      const parsed = await pdfParseModule(file.buffer);
      extracted = parsed?.text || '';
    } else if (pdfParseModule && typeof pdfParseModule.PDFParse === 'function') {
      const parser = new pdfParseModule.PDFParse({ data: file.buffer });
      try {
        const result = await parser.getText();
        extracted = result?.text || '';
        const cleanedQuick = extracted.replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '').trim();
        if (cleanedQuick.length < 25 && typeof parser.getScreenshot === 'function') {
          // Scanned PDF fallback: render first 2 pages and run Tesseract OCR
          const screenshots = await parser.getScreenshot({ scale: 1.6 });
          const pages = (screenshots?.pages || []).slice(0, 2);
          const ocrChunks = [];
          for (const page of pages) {
            if (page?.data) {
              const txt = await runOcrOnImageBuffer(Buffer.from(page.data));
              if (txt) ocrChunks.push(txt);
            }
          }
          extracted = ocrChunks.join('\n').trim();
        }
      } finally {
        await parser.destroy().catch(() => {});
      }
    } else {
      throw new Error('PDF parser library is misconfigured on server.');
    }

    const cleaned = extracted.replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '').trim();
    if (cleaned.length < 20) {
      throw new Error(
        'Could not extract selectable or OCR text from this PDF. Please upload a clearer PDF/DOCX or paste your resume text.'
      );
    }
    return cleaned;
  }

  if (
    ext === '.docx' ||
    file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return (result.value || '').trim();
  }

  // Fallback for .txt, .md, .csv
  return file.buffer.toString('utf8').trim();
};

/**
 * Extracts technical & bonus developer skills from raw text
 */
const extractSkills = (text) => {
  const detectedCore = new Set();
  const detectedBonus = new Set();

  Object.entries(SKILL_PATTERNS).forEach(([, def]) => {
    for (const pat of def.patterns) {
      if (pat.test(text)) {
        detectedCore.add(def.canonical);
        break;
      }
    }
  });

  BONUS_TOOL_PATTERNS.forEach((tool) => {
    if (tool.pattern.test(text)) {
      detectedBonus.add(tool.name);
    }
  });

  return {
    coreSkills: Array.from(detectedCore),
    bonusSkills: Array.from(detectedBonus),
  };
};

/**
 * Audit resume structural sections & formatting quality
 */
const evaluateResumeSections = (resumeText, bonusSkills) => {
  const textLower = resumeText.toLowerCase();

  const hasContact = /@|phone|\+\d{2}|linkedin\.com|github\.com/i.test(resumeText);
  const hasLinks = /github\.com|linkedin\.com|portfolio|vercel\.app|netlify\.app/i.test(resumeText);
  const hasEducation = /\b(mca|bca|b\.tech|b\.e|bsc|degree|university|college|cgpa|gpa|education)\b/i.test(textLower);
  const hasProjects = /\b(project|projects|built|developed|architected|implemented|application)\b/i.test(textLower);
  const hasExperienceOrCerts = /\b(intern|internship|experience|worked|certification|certified|hackathon)\b/i.test(textLower);
  const hasQuantifiedMetrics = /\b\d+%|\b\d+x\b|\b\d+\+\s*(users|requests|endpoints|questions|hours)/i.test(resumeText);

  return [
    {
      section: 'Contact & Portfolio Links',
      status: hasContact && hasLinks ? 'present' : hasContact ? 'partial' : 'missing',
      tip: hasLinks
        ? 'Great — contact details and GitHub/LinkedIn links detected.'
        : 'Add clickable GitHub, LinkedIn, and live project demo URLs right under your header.',
    },
    {
      section: 'Education & Academic Credentials',
      status: hasEducation ? 'present' : 'missing',
      tip: hasEducation
        ? 'Academic qualification section detected cleanly.'
        : 'Include your MCA/B.Tech degree, institution, graduation year, and CGPA (if >= 7.0).',
    },
    {
      section: 'Technical Skills Matrix',
      status: bonusSkills.length >= 2 ? 'present' : 'partial',
      tip:
        bonusSkills.length >= 2
          ? 'Grouped tools and frameworks strengthen recruiter scanning.'
          : 'Group skills clearly into Languages, Frameworks, Databases, and Developer Tools (Git, Postman, Docker).',
    },
    {
      section: 'Projects Showcase',
      status: hasProjects ? 'present' : 'missing',
      tip: hasProjects
        ? 'Project work found. Highlight architecture, tech stack, and live links.'
        : 'Add 2-3 end-to-end projects with clear problem statement, tech stack, and GitHub repo links.',
    },
    {
      section: 'Experience / Internships / Certifications',
      status: hasExperienceOrCerts ? 'present' : 'missing',
      tip: hasExperienceOrCerts
        ? 'Experience or certifications detected.'
        : 'Add internship training, open-source contributions, hackathons, or verified technical certifications.',
    },
    {
      section: 'Quantified Impact & Action Verbs',
      status: hasQuantifiedMetrics ? 'present' : 'partial',
      tip: hasQuantifiedMetrics
        ? 'Measurable impact metrics detected in project bullets.'
        : 'Use metrics in bullets (e.g., "Reduced API latency by 35%", "Built 12+ REST endpoints with JWT auth").',
    },
  ];
};

/**
 * Recommend Top matching Career Paths from a student's resume or self-reported skill list
 */
const recommendCareersFromResume = (resumeText, allCareers = []) => {
  const { coreSkills, bonusSkills } = extractSkills(resumeText);
  const coreLower = coreSkills.map((s) => s.toLowerCase());

  const ranked = allCareers.map((career) => {
    const reqs = career.requiredSkills || [];
    let matched = [];
    let missingMandatory = [];
    let weightedMatch = 0;
    let totalWeight = 0;

    reqs.forEach((req) => {
      const w = req.weight || 3;
      totalWeight += w;
      if (coreLower.includes(req.skillName.toLowerCase())) {
        matched.push(req.skillName);
        weightedMatch += w;
      } else if (req.isMandatory) {
        missingMandatory.push(req.skillName);
      }
    });

    let matchScore = totalWeight > 0 ? Math.round((weightedMatch / totalWeight) * 100) : 0;
    if (bonusSkills.length >= 2 && matched.length > 0) {
      matchScore = Math.min(98, matchScore + 5);
    }

    return {
      careerId: career._id,
      slug: career.slug,
      title: career.title,
      category: career.category,
      demandLevel: career.demandLevel,
      salaryRange: career.salaryRange,
      matchPercentage: matchScore,
      matchedSkills: matched,
      missingSkills: missingMandatory,
      reason:
        matched.length > 0
          ? `Matches ${matched.length}/${reqs.length} target skills (${matched.join(', ')}).`
          : 'Entry-level path you can build toward with focused foundation modules.',
    };
  });

  ranked.sort((a, b) => b.matchPercentage - a.matchPercentage);
  return {
    detectedCoreSkills: coreSkills,
    detectedBonusSkills: bonusSkills,
    recommendations: ranked.slice(0, 3),
    allRanked: ranked,
  };
};

/**
 * Call Gemini API for structured critique + bullet rewrites + suggested additions
 */
const getGeminiStructuredResumeReview = async (apiKey, resumeText, targetRole, matched, missing) => {
  const prompt = `Act as a Senior Technical Recruiter & ATS Optimization Expert for MCA & CS campus placements.
Target Role: ${targetRole}
Matched Skills in Resume: ${matched.join(', ') || 'None'}
Missing Role Requirements: ${missing.join(', ') || 'None'}

Resume Content:
${resumeText.slice(0, 2200)}

Return ONLY valid JSON matching this exact structure:
{
  "aiCritique": "Markdown string (concise 3-part review: Executive Assessment, Missing Keywords Strategy, Placement Readiness Tip)",
  "suggestedAdditions": ["Concrete thing to add #1", "Concrete thing to add #2", "Concrete thing to add #3", "Concrete thing to add #4"],
  "bulletRewrites": [
    { "before": "Weak or typical bullet phrasing from resume (or generic bullet)", "after": "Strong Action + Tech + Quantified Impact rewrite tailored for ${targetRole}" },
    { "before": "Second project or skill statement", "after": "Upgraded ATS-friendly rewrite with target keywords" }
  ]
}`;

  try {
    const raw = await callGemini({
      apiKey,
      prompt,
      temperature: 0.4,
      maxOutputTokens: 1500,
      timeoutMs: 18000,
      responseMimeType: 'application/json',
    });
    const cleaned = raw.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (err) {
    console.warn('Gemini resume structured review fallback:', err.message);
    return null;
  }
};

/**
 * Main Resume Analysis Engine
 */
const analyzeResumeAgainstCareer = async (
  resumeText,
  careerPath,
  apiKey = null,
  allCareers = [],
  fileName = ''
) => {
  if (!resumeText || resumeText.trim().length < 20) {
    throw new Error('Please provide substantial resume text (minimum 20 characters).');
  }

  const wordCount = resumeText.trim().split(/\s+/).length;
  const { coreSkills, bonusSkills } = extractSkills(resumeText);
  const sectionChecks = evaluateResumeSections(resumeText, bonusSkills);

  const requiredSkills = careerPath.requiredSkills || [];
  const matchedSkills = [];
  const missingSkills = [];
  let mandatoryMatched = 0;
  let mandatoryTotal = 0;

  const coreSkillsLower = coreSkills.map((s) => s.toLowerCase());

  requiredSkills.forEach((req) => {
    if (req.isMandatory) mandatoryTotal++;
    const isPresent = coreSkillsLower.includes(req.skillName.toLowerCase());

    if (isPresent) {
      matchedSkills.push(req.skillName);
      if (req.isMandatory) mandatoryMatched++;
    } else {
      missingSkills.push({
        skillName: req.skillName,
        requiredProficiency: req.requiredProficiency,
        requiredScore: req.requiredScore,
        isMandatory: req.isMandatory,
      });
    }
  });

  // 70% mandatory + 30% overall + bonus tools
  const mandatoryRatio = mandatoryTotal > 0 ? mandatoryMatched / mandatoryTotal : 0;
  const totalRatio = requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0;
  let atsScore = Math.round(mandatoryRatio * 70 + totalRatio * 30);
  if (bonusSkills.length >= 3) atsScore = Math.min(100, atsScore + 5);

  let matchTier = 'Low ATS Match';
  if (atsScore >= 80) matchTier = 'Excellent Placement Match';
  else if (atsScore >= 60) matchTier = 'Good Match (Needs Refinement)';
  else if (atsScore >= 40) matchTier = 'Moderate Match (Gaps Detected)';

  const recommendations = [];
  const missingMandatory = missingSkills.filter((m) => m.isMandatory).map((m) => m.skillName);

  if (missingMandatory.length > 0) {
    recommendations.push(
      `Critical ATS Alert: Explicitly add and demonstrate [${missingMandatory.join(', ')}] across your Skills & Projects sections.`
    );
  }
  if (wordCount < 150) {
    recommendations.push(
      'Resume appears too short. Expand technical project bullets using the Action Verb + Tech Stack + Measurable Impact formula.'
    );
  } else {
    recommendations.push(
      'Quantify engineering results in every project bullet (e.g., latency reduction, test coverage %, or concurrent users supported).'
    );
  }
  if (!bonusSkills.includes('Git & GitHub')) {
    recommendations.push('Include GitHub repository URLs and Git workflow collaboration details.');
  }
  if (!bonusSkills.includes('REST APIs')) {
    recommendations.push('Highlight RESTful API architecture, JWT authentication, and endpoint validation experience.');
  }

  // Career recommendations from resume
  const recommendedCareers =
    allCareers.length > 0 ? recommendCareersFromResume(resumeText, allCareers).recommendations : [];

  // Attempt Gemini structured critique
  let geminiData = null;
  if (apiKey && apiKey.trim() !== '') {
    geminiData = await getGeminiStructuredResumeReview(
      apiKey,
      resumeText,
      careerPath.title,
      matchedSkills,
      missingSkills.map((m) => m.skillName)
    );
  }

  const suggestedAdditions = geminiData?.suggestedAdditions || [
    missingMandatory.length > 0
      ? `Add a dedicated project using ${missingMandatory.slice(0, 2).join(' & ')} to eliminate mandatory ATS gaps.`
      : `Add system design / deployment details (Docker, CI/CD, cloud hosting) to stand out in ${careerPath.title} shortlisting.`,
    'Add a concise 2-line Professional Summary at the top tailored specifically to ' + careerPath.title + ' roles.',
    'Include live deployed demo links alongside GitHub repository links under each project.',
    'List verified technical assessment badges, coding profiles (LeetCode/HackerRank), or hackathon achievements.',
  ];

  const bulletRewrites = geminiData?.bulletRewrites || [
    {
      before: 'Built a web application using React and backend APIs for student management.',
      after: `Engineered a full-stack ${careerPath.title} platform using ${matchedSkills.slice(0, 3).join(', ') || 'modern web technologies'}, cutting manual tracking overhead by 45% with JWT security and modular REST APIs.`,
    },
    {
      before: 'Worked on database tables and queries for the project.',
      after: `Designed normalized database schemas and optimized query indexing in ${missingMandatory.includes('SQL') ? 'SQL & NoSQL' : 'MongoDB/SQL'}, improving data retrieval response times under load.`,
    },
  ];

  const aiCritique =
    geminiData?.aiCritique ||
    `### AI Resume Evaluation for ${careerPath.title}
- **Suitability:** Your resume shows competency in **${matchedSkills.join(', ') || 'foundational technologies'}**, achieving an ATS match score of **${atsScore}%**.
- **Keyword & Section Gaps:** To pass automated recruiter screening, explicitly add **${missingSkills.map((m) => m.skillName).join(', ') || 'quantified project metrics'}**.
- **Next Step:** Take the Skill Assessments for any missing items and use the suggested bullet upgrades below.`;

  return {
    fileName,
    atsScore,
    matchTier,
    targetRole: careerPath.title,
    wordCount,
    matchedSkills,
    missingSkills,
    bonusSkills,
    sectionChecks,
    recommendations,
    suggestedAdditions,
    bulletRewrites,
    recommendedCareers,
    aiCritique,
    analyzedAt: new Date(),
  };
};

module.exports = {
  analyzeResumeAgainstCareer,
  extractSkills,
  extractTextFromUploadedFile,
  recommendCareersFromResume,
};

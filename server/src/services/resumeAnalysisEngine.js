const https = require('https');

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

// Additional bonus industry tools and developer keywords
const BONUS_TOOL_PATTERNS = [
  { name: 'Git & GitHub', pattern: /\b(git|github|version control)\b/i },
  { name: 'REST APIs', pattern: /\b(rest|restful|api|endpoints)\b/i },
  { name: 'Node.js', pattern: /\b(node|nodejs|node\.js|express|expressjs)\b/i },
  { name: 'Docker', pattern: /\bdocker\b/i },
  { name: 'AWS Cloud', pattern: /\b(aws|amazon web services|ec2|s3)\b/i },
  { name: 'CI/CD Pipelines', pattern: /\b(ci\/cd|github actions|jenkins)\b/i },
  { name: 'Unit Testing', pattern: /\b(testing|jest|mocha|junit|pytest)\b/i },
  { name: 'Microservices', pattern: /\bmicroservices?\b/i },
  { name: 'Postman', pattern: /\bpostman\b/i },
  { name: 'Linux / Bash', pattern: /\b(linux|ubuntu|bash|shell)\b/i },
];

/**
 * Extracts skills from raw text
 */
const extractSkills = (text) => {
  const detectedCore = new Set();
  const detectedBonus = new Set();

  Object.entries(SKILL_PATTERNS).forEach(([skillKey, def]) => {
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
 * Call Gemini API for deep qualitative resume review if key is available
 */
const getGeminiResumeCritique = async (apiKey, resumeText, targetRole, matched, missing) => {
  return new Promise((resolve) => {
    const prompt = `Act as an expert technical recruiter and ATS specialist for MCA/Engineering college placements.
Target Role: ${targetRole}
Matched Skills: ${matched.join(', ') || 'None'}
Missing Role Requirements: ${missing.join(', ') || 'None'}

Resume Excerpt:
${resumeText.slice(0, 1500)}

Provide a concise, high-value 3-point actionable critique:
1. Executive Assessment (1-2 sentences on suitability for ${targetRole})
2. Exact Keywords to insert into technical skills & project sections
3. Recommended High-Impact Project or Bullet Point formulation.
Keep response direct and formatted in clean markdown.`;

    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.5, maxOutputTokens: 600 },
    });

    const url = new URL(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`);
    const req = https.request(
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
        timeout: 5000,
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              const parsed = JSON.parse(data);
              const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) return resolve(text);
            }
            resolve(null);
          } catch (e) {
            resolve(null);
          }
        });
      }
    );

    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.write(payload);
    req.end();
  });
};

/**
 * Main Resume Analysis Engine
 */
const analyzeResumeAgainstCareer = async (resumeText, careerPath, apiKey = null) => {
  if (!resumeText || resumeText.trim().length < 20) {
    throw new Error('Please provide substantial resume text (minimum 20 characters).');
  }

  const wordCount = resumeText.trim().split(/\s+/).length;
  const { coreSkills, bonusSkills } = extractSkills(resumeText);

  // Compare against CareerPath required skills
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

  // Calculate ATS Match Score
  // Mandatory skills carry 70% weight, overall skills carry 30% weight
  const mandatoryRatio = mandatoryTotal > 0 ? mandatoryMatched / mandatoryTotal : 0;
  const totalRatio = requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 0;
  let atsScore = Math.round(mandatoryRatio * 70 + totalRatio * 30);
  // Add small bonus for supporting tools (Git, REST APIs, etc.)
  if (bonusSkills.length >= 3) atsScore = Math.min(100, atsScore + 5);

  let matchTier = 'Low ATS Match';
  if (atsScore >= 80) matchTier = 'Excellent Placement Match';
  else if (atsScore >= 60) matchTier = 'Good Match (Needs Refinement)';
  else if (atsScore >= 40) matchTier = 'Moderate Match (Gaps Detected)';

  // Generate actionable recommendations
  const recommendations = [];

  if (missingSkills.length > 0) {
    const missingMandatory = missingSkills.filter((m) => m.isMandatory).map((m) => m.skillName);
    if (missingMandatory.length > 0) {
      recommendations.push(
        `Critical ATS Alert: Add explicit mentions and projects involving [${missingMandatory.join(', ')}] to your resume skills section.`
      );
    }
  }

  if (wordCount < 150) {
    recommendations.push(
      'Resume content appears brief. Expand on technical project descriptions using the Action + Tech + Impact format.'
    );
  } else {
    recommendations.push(
      'Ensure every project bullet point specifies the exact tools and measurable outcome (e.g. "Built with React & Node.js, achieving 99% test pass rate").'
    );
  }

  if (!bonusSkills.includes('Git & GitHub')) {
    recommendations.push('Include GitHub profile links and version control (Git) experience for campus placement shortlisting.');
  }

  if (!bonusSkills.includes('REST APIs')) {
    recommendations.push('Highlight experience designing or consuming RESTful APIs in your technical projects.');
  }

  // Attempt Gemini AI summary if configured
  let aiCritique = null;
  if (apiKey) {
    aiCritique = await getGeminiResumeCritique(
      apiKey,
      resumeText,
      careerPath.title,
      matchedSkills,
      missingSkills.map((m) => m.skillName)
    );
  }

  if (!aiCritique) {
    aiCritique = `### AI Resume Evaluation for ${careerPath.title}
- **Suitability:** Your resume demonstrates familiarity with **${matchedSkills.join(', ') || 'foundational concepts'}**, representing an ATS match score of **${atsScore}%**.
- **Keyword Deficit:** To pass automated recruiter filters, explicitly integrate missing core competencies: **${missingSkills.map((m) => m.skillName).join(', ') || 'None'}**.
- **Recommended Action:** Complete the skill assessment for your missing competencies and reflect verified scores in your technical achievements.`;
  }

  return {
    atsScore,
    matchTier,
    targetRole: careerPath.title,
    wordCount,
    matchedSkills,
    missingSkills,
    bonusSkills,
    recommendations,
    aiCritique,
    analyzedAt: new Date(),
  };
};

module.exports = { analyzeResumeAgainstCareer, extractSkills };

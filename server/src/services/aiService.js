const https = require('https');
const StudentProfile = require('../models/StudentProfile');
const SkillProfile = require('../models/SkillProfile');
const SkillGapReport = require('../models/SkillGapReport');
const LearningRoadmap = require('../models/LearningRoadmap');
const { searchKnowledgeBase } = require('./ragKnowledgeBase');

/**
 * Builds student context string from actual MongoDB records
 */
const buildStudentContext = async (studentId) => {
  const profile = await StudentProfile.findOne({ student: studentId });
  const skillProfile = await SkillProfile.findOne({ student: studentId });
  const latestGapReport = await SkillGapReport.findOne({ student: studentId }).sort({ calculatedAt: -1 });
  const activeRoadmap = await LearningRoadmap.findOne({ student: studentId, isActive: true });

  let contextStr = `STUDENT CONTEXT (From Real Database Records):\n`;
  if (profile) {
    contextStr += `- Target Career Goal: ${profile.targetCareerTitle || 'Not selected yet'}\n`;
    contextStr += `- Current Career Readiness Score: ${profile.readinessScore || 0}%\n`;
    contextStr += `- Learning Pace: ${profile.learningPace}\n`;
  } else {
    contextStr += `- No student profile found.\n`;
  }

  if (skillProfile && skillProfile.skills && skillProfile.skills.length > 0) {
    const skillSummaries = skillProfile.skills
      .map((s) => `${s.skillName}: ${s.proficiencyLevel} (${s.scorePercentage}%)`)
      .join(', ');
    contextStr += `- Assessed Skills (${skillProfile.skills.length}): ${skillSummaries}\n`;
  } else {
    contextStr += `- Assessed Skills: None assessed yet.\n`;
  }

  if (latestGapReport) {
    const strongSkills = latestGapReport.gaps.filter((g) => g.status === 'strong').map((g) => g.skillName).join(', ') || 'None';
    const partialSkills = latestGapReport.gaps.filter((g) => g.status === 'partial').map((g) => `${g.skillName} (gap ${g.gapScore}%)`).join(', ') || 'None';
    const missingSkills = latestGapReport.gaps.filter((g) => g.status === 'missing').map((g) => g.skillName).join(', ') || 'None';

    contextStr += `- Skill Gap Analysis for ${latestGapReport.careerTitle}:\n`;
    contextStr += `  * Strong Skills (Benchmark Met): ${strongSkills}\n`;
    contextStr += `  * Partial Skills (Needs Improvement): ${partialSkills}\n`;
    contextStr += `  * Missing Skills (Unassessed): ${missingSkills}\n`;
    contextStr += `  * Skill Coverage: ${latestGapReport.readinessBreakdown?.skillCoverage || 0}%\n`;
    contextStr += `  * Proficiency Match: ${latestGapReport.readinessBreakdown?.proficiencyMatch || 0}%\n`;
  } else {
    contextStr += `- Skill Gap Analysis: Not generated yet.\n`;
  }

  if (activeRoadmap) {
    contextStr += `- Active Roadmap: "${activeRoadmap.title}" - ${activeRoadmap.progressPercentage}% complete (${activeRoadmap.completedTasks}/${activeRoadmap.totalTasks} tasks done).\n`;
  } else {
    contextStr += `- Active Roadmap: No active roadmap generated.\n`;
  }

  return {
    contextText: contextStr,
    metadata: {
      targetCareer: profile?.targetCareerTitle || null,
      readinessScore: profile?.readinessScore || 0,
      skillsCount: skillProfile?.skills?.length || 0,
      roadmapProgress: activeRoadmap?.progressPercentage || 0,
    },
  };
};

/**
 * Call Google Gemini REST API if GEMINI_API_KEY is available
 */
const callGeminiAPI = async (apiKey, systemInstruction, conversationHistory, userPrompt) => {
  return new Promise((resolve, reject) => {
    // Format Gemini contents payload
    const contents = [];

    // Add prior conversation messages
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.slice(-6).forEach((msg) => {
        contents.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      });
    }

    // Append latest prompt
    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }],
    });

    const payload = JSON.stringify({
      system_instruction: {
        parts: [{ text: systemInstruction }],
      },
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    });

    const url = new URL(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`);

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: 10000,
    };

    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const parsed = JSON.parse(data);
            const reply = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (reply) return resolve(reply);
          }
          reject(new Error(`Gemini API HTTP ${res.statusCode}: ${data}`));
        } catch (err) {
          reject(err);
        }
      });
    });

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini API call timed out'));
    });

    req.write(payload);
    req.end();
  });
};

/**
 * High-quality grounded fallback engine when external LLM API key is not supplied
 */
const generateGroundedResponse = (userPrompt, studentContext, knowledgeSnippets) => {
  const promptLower = userPrompt.toLowerCase();
  const meta = studentContext.metadata;

  // 1. Inquiries about student's own score or readiness
  if (promptLower.includes('readiness') || promptLower.includes('score') || promptLower.includes('how ready') || promptLower.includes('my progress')) {
    if (!meta.targetCareer || meta.targetCareer === 'Not Selected') {
      return `### Career Readiness Status\n\nYou currently have **not selected a target career goal** yet! 🎯\n\nTo calculate your readiness score:\n1. Navigate to **Career Goals** and choose a target path (such as Full Stack Developer, Frontend, or Backend).\n2. Take technical assessments in the required skills.\n3. Your personalized readiness score will automatically calculate using our explainable formula (40% Proficiency Match + 35% Skill Coverage + 25% Roadmap Tasks).`;
    }

    return `### Your Career Readiness for ${meta.targetCareer}\n\n- **Current Overall Readiness Score:** **${meta.readinessScore}%**\n- **Assessed Skills:** ${meta.skillsCount} technical domains\n- **Roadmap Execution:** ${meta.roadmapProgress}% completed\n\n**Calculation Breakdown:**\nYour score is calculated directly from your actual assessments in our database. Every assessment you pass and every roadmap task you complete increases your readiness score toward industry qualification (>85%).\n\n👉 *Next Step:* Check your **Skill Gap Analysis** tab to see which specific skills have the largest gap!`;
  }

  // 2. Inquiries about skill gaps or what to learn next
  if (promptLower.includes('gap') || promptLower.includes('what should i learn') || promptLower.includes('weak') || promptLower.includes('next')) {
    return `### Personalized Skill Gap Recommendations\n\nBased on your active records for **${meta.targetCareer || 'your chosen profile'}**:\n\n${studentContext.contextText}\n\n**Action Plan:**\n1. Focus on any skills marked **Missing** or **High Priority Partial Gap**.\n2. Complete the tasks assigned in **Phase 1: Foundation & Priority Deficit Resolution** in your Roadmap.\n3. Retake the skill assessment once you've reviewed the recommended documentation to increase your proficiency tier!`;
  }

  // 3. Inquiries about project / team / MCA context
  if (promptLower.includes('who made') || promptLower.includes('team') || promptLower.includes('project') || promptLower.includes('mca')) {
    return `### About StudentPulse AI\n\n**StudentPulse AI** is an MCA MSE-1 Project-Based Learning platform developed by:\n- **Broja kishor** (2628mca0247)\n- **Harsh Shukla** (2628mca0141)\n- **Ayush Bhatt** (2628mca0093)\n- **Harsh Kumar Singh** (2628mca0250)\n\n**Mission:** Bridging the student career-readiness gap through AI-powered skill profiling, gap analysis, and tailored roadmaps.`;
  }

  // 4. Inquiries about technical concepts (JavaScript, React, SQL, Java, Python, etc.)
  if (knowledgeSnippets && knowledgeSnippets.length > 0) {
    const topSnippet = knowledgeSnippets[0];
    return `### Technical Guidance: ${topSnippet.topic}\n\n${topSnippet.content}\n\n**Context for your learning journey:**\nApplying this concept directly in your roadmap capstone project will help solidify your proficiency for technical interviews.`;
  }

  // 5. Default grounded guidance
  return `### StudentPulse Career Advisor\n\nHello! I am your AI Career Advisor grounded in your verified StudentPulse AI profile.\n\n**Your Current Profile Snapshot:**\n- **Career Goal:** ${meta.targetCareer || 'None selected'}\n- **Readiness Score:** ${meta.readinessScore}%\n- **Assessed Skills:** ${meta.skillsCount}\n- **Roadmap Completion:** ${meta.roadmapProgress}%\n\nYou can ask me about:\n- How your skill gaps are calculated\n- What specific topics to study next\n- Technical explanations of JavaScript, React, SQL, Java, or Python concepts\n- Preparing for technical interviews in your chosen career path.`;
};

/**
 * Main AI Assistant processor
 */
const processChatMessage = async (studentId, userPrompt, conversationHistory = []) => {
  // 1. Pull live student context
  const studentContext = await buildStudentContext(studentId);

  // 2. Retrieve relevant domain knowledge
  const knowledgeSnippets = searchKnowledgeBase(userPrompt);
  const knowledgeStr = knowledgeSnippets.map((k) => `[TOPIC: ${k.topic}]\n${k.content}`).join('\n\n');

  // 3. Prepare system prompt
  const systemInstruction = `You are StudentPulse AI Assistant, an expert career advisor and technical mentor for MCA and Computer Science students.
You must adhere strictly to these rules:
1. Base all personal advice on the authenticated student's real profile data provided below.
2. NEVER invent fake assessment scores, imaginary certifications, or fake statistics.
3. Be encouraging, precise, and technically accurate. Explain programming concepts step by step with code examples when appropriate.
4. Ground your advice in the provided StudentPulse AI Project Knowledge.

${studentContext.contextText}

STUDENTPULSE DOMAIN KNOWLEDGE:
${knowledgeStr}
`;

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      console.log('🤖 Sending request to Google Gemini API...');
      const responseText = await callGeminiAPI(apiKey, systemInstruction, conversationHistory, userPrompt);
      return {
        reply: responseText,
        source: 'gemini-ai',
        metadata: studentContext.metadata,
      };
    } catch (apiErr) {
      console.warn('⚠️ Gemini API invocation failed, falling back to grounded response engine:', apiErr.message);
    }
  }

  // Fallback to grounded contextual engine
  const fallbackReply = generateGroundedResponse(userPrompt, studentContext, knowledgeSnippets);
  return {
    reply: fallbackReply,
    source: 'grounded-knowledge-engine',
    metadata: studentContext.metadata,
  };
};

module.exports = { processChatMessage, buildStudentContext };

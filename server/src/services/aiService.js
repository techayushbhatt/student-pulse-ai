const StudentProfile = require('../models/StudentProfile');
const SkillProfile = require('../models/SkillProfile');
const SkillGapReport = require('../models/SkillGapReport');
const LearningRoadmap = require('../models/LearningRoadmap');
const MockInterview = require('../models/MockInterview');
const { searchKnowledgeBase } = require('./ragKnowledgeBase');
const { callGemini } = require('./geminiClient');

/**
 * Builds student context string from actual MongoDB records
 */
const buildStudentContext = async (studentId) => {
  const profile = await StudentProfile.findOne({ student: studentId });
  const skillProfile = await SkillProfile.findOne({ student: studentId });
  const latestGapReport = await SkillGapReport.findOne({ student: studentId }).sort({ calculatedAt: -1 });
  const activeRoadmap = await LearningRoadmap.findOne({ student: studentId, isActive: true });
  const recentInterviews = await MockInterview.find({ student: studentId, status: 'completed' })
    .sort({ completedAt: -1 })
    .limit(2);

  let contextStr = `STUDENT CONTEXT (From Real Database Records):\n`;
  if (profile) {
    contextStr += `- Target Career Goal: ${profile.targetCareerTitle || 'Not selected yet'}\n`;
    contextStr += `- Current Career Readiness Score: ${profile.readinessScore || 0}%\n`;
    contextStr += `- Learning Pace: ${profile.learningPace}\n`;
    if (profile.latestResumeAnalysis?.atsScore) {
      contextStr += `- Latest Resume ATS Match: ${profile.latestResumeAnalysis.atsScore}% for ${profile.latestResumeAnalysis.targetRole}\n`;
    }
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

  if (recentInterviews.length > 0) {
    const latestInt = recentInterviews[0];
    contextStr += `- Latest Mock Interview (${latestInt.interviewType} for ${latestInt.targetRole}): ${latestInt.overallScore}% (Technical: ${latestInt.technicalScore}%, Communication: ${latestInt.communicationScore}%).\n`;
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
 * Call Google Gemini API with conversation history
 */
const callGeminiChat = async (apiKey, systemInstruction, conversationHistory, userPrompt) => {
  const contents = [];

  if (conversationHistory && conversationHistory.length > 0) {
    conversationHistory.slice(-6).forEach((msg) => {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    });
  }

  contents.push({
    role: 'user',
    parts: [{ text: userPrompt }],
  });

  return callGemini({
    apiKey,
    systemInstruction,
    contents,
    temperature: 0.7,
    maxOutputTokens: 2048,
    timeoutMs: 18000,
  });
};

/**
 * Grounded fallback engine when external LLM API key is not supplied or fails
 */
const generateGroundedResponse = (userPrompt, studentContext, knowledgeSnippets) => {
  const promptLower = userPrompt.toLowerCase();
  const meta = studentContext.metadata;

  if (promptLower.includes('readiness') || promptLower.includes('score') || promptLower.includes('how ready') || promptLower.includes('my progress')) {
    if (!meta.targetCareer || meta.targetCareer === 'Not Selected') {
      return `### Career Readiness Status\n\nYou currently have **not selected a target career goal** yet!\n\nTo calculate your readiness score:\n1. Open **AI Skill Gap Analyzer** (or **Career Goals**) and pick a target path—or upload your resume for an AI recommendation.\n2. Take technical assessments in the required skills.\n3. Your personalized readiness score will calculate using our formula (40% Proficiency Match + 35% Skill Coverage + 25% Roadmap Tasks).`;
    }

    return `### Your Career Readiness for ${meta.targetCareer}\n\n- **Current Overall Readiness Score:** **${meta.readinessScore}%**\n- **Assessed Skills:** ${meta.skillsCount} technical domains\n- **Roadmap Execution:** ${meta.roadmapProgress}% completed\n\nUse the **Readiness Calculator** to simulate how improving specific skills or weekly study hours lifts your score above 85%!`;
  }

  if (promptLower.includes('gap') || promptLower.includes('what should i learn') || promptLower.includes('weak') || promptLower.includes('next')) {
    return `### Personalized Skill Gap Recommendations\n\nBased on your active records for **${meta.targetCareer || 'your chosen profile'}**:\n\n${studentContext.contextText}\n\n**Action Plan:**\n1. Focus on skills marked **Missing** or **High Priority Partial Gap**.\n2. Follow **Courses & Roadmap** for curated YouTube playlists and docs.\n3. Practice in **AI Mock Interview** to validate both technical concepts and HR communication.`;
  }

  if (promptLower.includes('who made') || promptLower.includes('team') || promptLower.includes('project') || promptLower.includes('mca')) {
    return `### About StudentPulse AI\n\n**StudentPulse AI** is an MCA MSE-1 Project-Based Learning platform developed by:\n- **Broja kishor** (2628mca0247)\n- **Harsh Shukla** (2628mca0141)\n- **Ayush Bhatt** (2628mca0093)\n- **Harsh Kumar Singh** (2628mca0250)\n\n**Mission:** Bridging the student career-readiness gap through AI skill profiling, gap analysis, mock interviews, and tailored roadmaps.`;
  }

  if (knowledgeSnippets && knowledgeSnippets.length > 0) {
    const topSnippet = knowledgeSnippets[0];
    return `### Technical Guidance: ${topSnippet.topic}\n\n${topSnippet.content}\n\n**Context for your learning journey:**\nApplying this concept directly in your roadmap projects and practicing explaining it aloud in the **AI Mock Interview** module will build interview confidence.`;
  }

  return `### StudentPulse AI Career Mentor\n\nHello! I am your AI Career Mentor grounded in your verified StudentPulse AI profile.\n\n**Your Current Profile Snapshot:**\n- **Career Goal:** ${meta.targetCareer || 'None selected'}\n- **Readiness Score:** ${meta.readinessScore}%\n- **Assessed Skills:** ${meta.skillsCount}\n- **Roadmap Completion:** ${meta.roadmapProgress}%\n\nYou can ask me about:\n- Coding doubts (JavaScript, React, Java, Python, SQL, DSA)\n- Which skills to learn next and how to improve your ATS resume\n- Mock interview prep tips and career path comparisons.`;
};

/**
 * Main AI Assistant processor
 */
const processChatMessage = async (studentId, userPrompt, conversationHistory = []) => {
  const studentContext = await buildStudentContext(studentId);
  const knowledgeSnippets = searchKnowledgeBase(userPrompt);
  const knowledgeStr = knowledgeSnippets.map((k) => `[TOPIC: ${k.topic}]\n${k.content}`).join('\n\n');

  const systemInstruction = `You are StudentPulse AI Career Mentor, an expert career advisor, coding mentor, and interview coach for MCA and engineering students.
Adhere strictly to these rules:
1. Ground all personalized guidance in the student's actual database records below.
2. NEVER invent fake assessment scores, imaginary certifications, or fabricated statistics.
3. Explain programming/interview doubts clearly step by step with clean examples when helpful.
4. Recommend checking relevant StudentPulse AI modules (Smart Assessments, Courses & Roadmap, AI Mock Interview, Readiness Calculator, Resume Analyzer) where genuinely useful.

${studentContext.contextText}

STUDENTPULSE DOMAIN KNOWLEDGE:
${knowledgeStr}
`;

  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey.trim() !== '') {
    try {
      console.log('🤖 Sending request to Google Gemini API...');
      const responseText = await callGeminiChat(apiKey, systemInstruction, conversationHistory, userPrompt);
      return {
        reply: responseText,
        source: 'gemini-ai',
        metadata: studentContext.metadata,
      };
    } catch (apiErr) {
      console.warn('⚠️ Gemini API invocation failed, falling back to grounded response engine:', apiErr.message);
    }
  }

  const fallbackReply = generateGroundedResponse(userPrompt, studentContext, knowledgeSnippets);
  return {
    reply: fallbackReply,
    source: 'grounded-knowledge-engine',
    metadata: studentContext.metadata,
  };
};

module.exports = { processChatMessage, buildStudentContext };

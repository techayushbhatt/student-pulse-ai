const { callGemini } = require('./geminiClient');

const FALLBACK_TECHNICAL_BANK = {
  'Full Stack Developer': [
    { category: 'Technical', topic: 'REST APIs & HTTP', question: 'Explain the difference between PUT and PATCH HTTP methods and how you design idempotent REST APIs.', hint: 'Discuss full replacement vs partial update and status codes.' },
    { category: 'Technical', topic: 'React State & Hooks', question: 'How does useEffect cleanup prevent memory leaks or stale subscriptions in React applications?', hint: 'Mention unmount lifecycle and dependency array re-runs.' },
    { category: 'Coding', topic: 'JavaScript Async & Event Loop', question: 'Explain how the JavaScript Event Loop prioritizes Promises (microtasks) versus setTimeout callbacks (macrotasks).', hint: 'Trace call stack -> microtask queue -> macrotask queue.' },
    { category: 'System Design', topic: 'Authentication & Database', question: 'How would you implement secure JWT authentication with MongoDB indexing for high-traffic user logins?', hint: 'Cover bcrypt hashing, token expiry, HTTP-only or Bearer headers, and email indexing.' },
  ],
  'Frontend Developer': [
    { category: 'Technical', topic: 'React Performance', question: 'When should you use useMemo and useCallback in React, and when can overusing them hurt performance?', hint: 'Reference referential equality and child React.memo optimization.' },
    { category: 'Technical', topic: 'CSS Layout', question: 'Compare CSS Flexbox and CSS Grid. When would you choose one over the other in a dashboard UI?', hint: '1D axis alignment vs 2D row/column layout.' },
    { category: 'Coding', topic: 'JavaScript Closures', question: 'What is a closure in JavaScript? Give a practical UI example like debouncing a search input.', hint: 'Lexical scoping and preserving timer state across calls.' },
  ],
  'Backend Developer': [
    { category: 'Technical', topic: 'Database Indexing', question: 'How do B-Tree indexes speed up SQL/NoSQL reads, and what trade-off do they introduce for writes?', hint: 'Cover read lookup O(log n) vs write overhead & storage.' },
    { category: 'System Design', topic: 'API Scalability', question: 'How do rate limiting, caching (Redis), and pagination protect a Node.js backend from traffic spikes?', hint: 'Mention sliding window / token bucket and cache-aside pattern.' },
    { category: 'Technical', topic: 'ACID Transactions', question: 'Explain ACID properties with a real banking transfer example.', hint: 'Atomicity, Consistency, Isolation, Durability.' },
  ],
  'Java Developer': [
    { category: 'Technical', topic: 'Core Java OOP', question: 'Explain the difference between an Abstract Class and an Interface in modern Java (Java 8+).', hint: 'Multiple inheritance of types, default methods, constructors, and state.' },
    { category: 'Technical', topic: 'Java Collections', question: 'How does HashMap work internally in Java, including hash collisions and treeification in Java 8?', hint: 'hashCode(), equals(), buckets, linked list to Red-Black tree threshold.' },
    { category: 'Technical', topic: 'Spring Boot', question: 'Explain Dependency Injection and Inversion of Control in Spring Boot.', hint: 'Constructor injection, Spring IoC container, testability.' },
  ],
  'Python Developer': [
    { category: 'Technical', topic: 'Python Internals', question: 'What is the Global Interpreter Lock (GIL) in CPython, and how do asyncio or multiprocessing handle concurrency?', hint: 'CPU-bound vs I/O-bound workloads.' },
    { category: 'Coding', topic: 'Generators & Decorators', question: 'Explain Python decorators and generators with yield, and where they save memory.', hint: 'Lazy evaluation O(1) memory and wrapper functions.' },
    { category: 'Technical', topic: 'FastAPI / Django', question: 'How does FastAPI achieve automatic validation and high throughput compared to traditional synchronous frameworks?', hint: 'ASGI, async/await, and Pydantic schemas.' },
  ],
  'Data Analyst': [
    { category: 'Technical', topic: 'SQL Window Functions', question: 'Explain the difference between GROUP BY and Window Functions (ROW_NUMBER / RANK OVER PARTITION BY) in SQL.', hint: 'Row collapsing vs preserving row-level detail.' },
    { category: 'Technical', topic: 'Data Cleaning', question: 'How do you handle missing values, outliers, and skewed distributions before building a stakeholder report?', hint: 'Mean/median imputation, IQR/z-score, business context.' },
    { category: 'System Design', topic: 'KPI Dashboards', question: 'Suppose an e-commerce conversion rate drops 15% week-over-week. How would you investigate the root cause using SQL and metrics?', hint: 'Segment by funnel step, device, traffic source, and region.' },
  ],
};

const FALLBACK_HR_BANK = [
  {
    category: 'HR',
    topic: 'Self-Introduction & Career Alignment',
    question: 'Tell me about yourself, your favorite technical project so far, and why you are targeting this career role.',
    hint: 'Structure in 3 parts: Academic background -> Key project & measurable tech skills -> Why this role.',
    idealKeyPoints: ['education background', 'project impact', 'target role motivation'],
  },
  {
    category: 'Behavioral',
    topic: 'Problem Solving Under Pressure (STAR)',
    question: 'Describe a difficult bug or technical challenge you faced in a project. How did you debug and resolve it?',
    hint: 'Use the STAR framework: Situation, Task, Action (debugging steps), Result.',
    idealKeyPoints: ['situation', 'debugging steps', 'resolution', 'learning'],
  },
  {
    category: 'Behavioral',
    topic: 'Teamwork & Conflict Resolution',
    question: 'Tell me about a time you disagreed with a teammate or had a tight deadline. How did you ensure the project succeeded?',
    hint: 'Show empathy, data-driven communication, and ownership.',
    idealKeyPoints: ['collaboration', 'communication', 'deadline', 'outcome'],
  },
  {
    category: 'HR',
    topic: 'Growth Mindset & Learning',
    question: 'What is one technical skill you recently noticed you lacked, and what concrete plan did you follow to learn it?',
    hint: 'Mention self-awareness, structured practice, and building something with it.',
    idealKeyPoints: ['self-awareness', 'learning plan', 'practical application'],
  },
];

/**
 * Generates 5 interview questions tailored to role, interviewType ('Technical' | 'Non-Technical / HR' | 'Mixed'), and difficulty
 */
const generateInterviewQuestions = async ({
  targetRole = 'Full Stack Developer',
  interviewType = 'Mixed',
  difficulty = 'Intermediate',
  studentSkills = [],
  apiKey = null,
}) => {
  if (apiKey && apiKey.trim() !== '') {
    try {
      const prompt = `Generate exactly 5 realistic interview questions for an MCA/Engineering candidate applying for "${targetRole}".
Interview Type: ${interviewType}
Difficulty: ${difficulty}
Candidate's Known Skills: ${studentSkills.join(', ') || 'General CS'}

Rules:
- If Interview Type is "Technical", include 4 Technical/Coding questions and 1 System Design question.
- If Interview Type is "Non-Technical / HR", include 5 HR and Behavioral (STAR) questions relevant to tech placements.
- If Interview Type is "Mixed", include 3 Technical/Coding/System Design questions and 2 HR/Behavioral questions.

Return ONLY valid JSON array of 5 objects:
[
  {
    "index": 1,
    "category": "Technical" | "Coding" | "System Design" | "HR" | "Behavioral",
    "topic": "Short topic label",
    "question": "Clear interview question",
    "hint": "1-sentence hint to guide a good answer",
    "idealKeyPoints": ["key concept 1", "key concept 2", "key concept 3"]
  }
]`;

      const raw = await callGemini({
        apiKey,
        prompt,
        temperature: 0.6,
        maxOutputTokens: 1600,
        timeoutMs: 18000,
        responseMimeType: 'application/json',
      });
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (Array.isArray(parsed) && parsed.length >= 3) {
        return parsed.slice(0, 5).map((q, idx) => ({
          index: idx + 1,
          category: q.category || (interviewType === 'Non-Technical / HR' ? 'HR' : 'Technical'),
          topic: q.topic || targetRole,
          question: q.question,
          hint: q.hint || '',
          idealKeyPoints: Array.isArray(q.idealKeyPoints) ? q.idealKeyPoints : [],
        }));
      }
    } catch (err) {
      console.warn('Gemini interview generation fallback:', err.message);
    }
  }

  // Deterministic curated fallback
  const techPool =
    FALLBACK_TECHNICAL_BANK[targetRole] || FALLBACK_TECHNICAL_BANK['Full Stack Developer'];
  let selected = [];

  if (interviewType === 'Technical') {
    selected = [...techPool, ...FALLBACK_TECHNICAL_BANK['Backend Developer']].slice(0, 5);
  } else if (interviewType === 'Non-Technical / HR') {
    selected = [
      ...FALLBACK_HR_BANK,
      {
        category: 'HR',
        topic: 'Career Vision',
        question: `Where do you see your technical growth over the next 2 years as a ${targetRole}?`,
        hint: 'Connect learning goals, team contribution, and ownership.',
        idealKeyPoints: ['growth', 'ownership', 'impact'],
      },
    ];
  } else {
    // Mixed: 3 Technical + 2 HR/Behavioral
    selected = [...techPool.slice(0, 3), ...FALLBACK_HR_BANK.slice(0, 2)];
  }

  return selected.map((q, idx) => ({
    index: idx + 1,
    category: q.category,
    topic: q.topic,
    question: q.question,
    hint: q.hint || '',
    idealKeyPoints: q.idealKeyPoints || [q.topic.toLowerCase()],
  }));
};

/**
 * Evaluate submitted interview answers (text or voice transcripts) and produce instant scorecard
 */
const evaluateInterviewSession = async ({ interview, submittedAnswers, apiKey = null }) => {
  const answerMap = new Map();
  (submittedAnswers || []).forEach((a) => {
    answerMap.set(Number(a.questionIndex), a);
  });

  // Try Gemini batch evaluation first for rich authentic feedback
  if (apiKey && apiKey.trim() !== '') {
    try {
      const qaPayload = interview.questions.map((q) => {
        const ans = answerMap.get(q.index) || {};
        const text = (ans.answerText || '').trim();
        const words = text ? text.split(/\s+/).length : 0;
        const duration = Math.max(1, Number(ans.durationSeconds || 30));
        const wpm = ans.wpm || (words > 0 ? Math.round((words / duration) * 60) : 0);
        const fillerMatches = text.match(/\b(um+|uh+|basically|actually|like|you know)\b/gi);
        const fillerCount = ans.fillerCount ?? (fillerMatches ? fillerMatches.length : 0);

        return {
          questionIndex: q.index,
          category: q.category,
          topic: q.topic,
          question: q.question,
          candidateAnswer: text || '[No answer provided]',
          answerMode: ans.answerMode || 'text',
          speechFluency: ans.answerMode === 'voice' ? { wpm, fillerCount, durationSeconds: duration } : null,
        };
      });

      const prompt = `Evaluate this ${interview.difficulty} ${interview.interviewType} mock interview for the target role "${interview.targetRole}".

Candidate Q&A Transcript:
${JSON.stringify(qaPayload, null, 2)}

Instructions:
- Score fairly based on actual answer quality. If an answer is "[No answer provided]" or 1-2 meaningless words, score it 0-15.
- Provide constructive, honest feedback per question plus a concise ideal sample answer.
- Return ONLY valid JSON matching this schema:
{
  "overallScore": 0-100,
  "technicalScore": 0-100,
  "communicationScore": 0-100,
  "confidenceScore": 0-100,
  "overallFeedback": "2-3 sentence summary of candidate performance",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "perQuestion": [
    {
      "questionIndex": 1,
      "score": 0-100,
      "strengthFeedback": "What worked well",
      "improvementFeedback": "What was missing or unclear",
      "idealAnswer": "Concise 2-3 sentence model answer"
    }
  ]
}`;

      const raw = await callGemini({
        apiKey,
        prompt,
        temperature: 0.3,
        maxOutputTokens: 2048,
        timeoutMs: 22000,
        responseMimeType: 'application/json',
      });

      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      if (parsed && Array.isArray(parsed.perQuestion)) {
        const evalMap = new Map();
        parsed.perQuestion.forEach((p) => evalMap.set(Number(p.questionIndex), p));

        const responses = interview.questions.map((q) => {
          const ans = answerMap.get(q.index) || {};
          const ev = evalMap.get(q.index) || {};
          const text = (ans.answerText || '').trim();
          const words = text ? text.split(/\s+/).length : 0;
          const duration = Math.max(1, Number(ans.durationSeconds || 30));
          const computedWpm = ans.wpm || (words > 0 ? Math.round((words / duration) * 60) : 0);
          const fillerMatches = text.match(/\b(um+|uh+|basically|actually|like|you know)\b/gi);
          const computedFillers = ans.fillerCount ?? (fillerMatches ? fillerMatches.length : 0);
          return {
            questionIndex: q.index,
            questionText: q.question,
            category: q.category,
            answerText: text,
            answerMode: ans.answerMode || 'text',
            durationSeconds: ans.durationSeconds || 0,
            wpm: computedWpm,
            fillerCount: computedFillers,
            score: Math.min(100, Math.max(0, Math.round(ev.score ?? 50))),
            strengthFeedback: ev.strengthFeedback || 'Attempted the prompt.',
            improvementFeedback: ev.improvementFeedback || 'Add concrete technical examples.',
            idealAnswer: ev.idealAnswer || `Cover core concepts of ${q.topic} with real project examples.`,
          };
        });

        return {
          responses,
          overallScore: Math.min(100, Math.max(0, Math.round(parsed.overallScore || 0))),
          technicalScore: Math.min(100, Math.max(0, Math.round(parsed.technicalScore || 0))),
          communicationScore: Math.min(100, Math.max(0, Math.round(parsed.communicationScore || 0))),
          confidenceScore: Math.min(100, Math.max(0, Math.round(parsed.confidenceScore || 0))),
          evaluationSource: 'gemini-ai',
          overallFeedback: parsed.overallFeedback || 'Interview evaluation completed.',
          strengths: parsed.strengths || [],
          improvements: parsed.improvements || [],
        };
      }
    } catch (err) {
      console.warn('Gemini interview evaluation fallback:', err.message);
    }
  }

  // Deterministic rubric fallback (never crashes if Gemini unavailable)
  const techScores = [];
  const commScores = [];

  const responses = interview.questions.map((q) => {
    const ans = answerMap.get(q.index) || {};
    const text = (ans.answerText || '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const duration = Math.max(1, Number(ans.durationSeconds || 30));
    const computedWpm = ans.wpm || (words > 0 ? Math.round((words / duration) * 60) : 0);
    const fillerMatches = text.match(/\b(um+|uh+|basically|actually|like|you know)\b/gi);
    const computedFillers = ans.fillerCount ?? (fillerMatches ? fillerMatches.length : 0);

    let qScore = 0;
    if (words === 0) {
      qScore = 0;
    } else {
      const lengthScore = Math.min(55, words * 2);
      const keyHits = (q.idealKeyPoints || []).filter((kp) =>
        text.toLowerCase().includes(kp.toLowerCase().split(' ')[0])
      ).length;
      const conceptScore =
        q.idealKeyPoints && q.idealKeyPoints.length > 0
          ? Math.round((keyHits / q.idealKeyPoints.length) * 35)
          : 20;
      const structureBonus = text.includes('because') || text.includes('example') || words >= 25 ? 10 : 0;
      qScore = Math.min(95, lengthScore + conceptScore + structureBonus);
    }

    if (q.category === 'HR' || q.category === 'Behavioral') {
      commScores.push(qScore);
    } else {
      techScores.push(qScore);
    }

    return {
      questionIndex: q.index,
      questionText: q.question,
      category: q.category,
      answerText: text,
      answerMode: ans.answerMode || 'text',
      durationSeconds: ans.durationSeconds || 0,
      wpm: computedWpm,
      fillerCount: computedFillers,
      score: qScore,
      strengthFeedback:
        words >= 20
          ? 'Good detailed explanation with clear communication.'
          : words > 0
          ? 'Concise answer; expand with real implementation details.'
          : 'Question skipped.',
      improvementFeedback:
        words === 0
          ? 'Provide at least a structured baseline answer even if unsure.'
          : `Include concrete keywords related to ${q.topic} and give a project example.`,
      idealAnswer: `${q.hint || `Explain ${q.topic} clearly`} Back your answer with a real project scenario and measurable outcome.`,
    };
  });

  const avg = (arr) => (arr.length ? Math.round(arr.reduce((s, x) => s + x, 0) / arr.length) : 0);
  const overallScore = avg(responses.map((r) => r.score));
  const technicalScore = techScores.length ? avg(techScores) : overallScore;
  const communicationScore = commScores.length ? avg(commScores) : Math.min(100, overallScore + 5);
  const confidenceScore = Math.round((overallScore + communicationScore) / 2);

  return {
    responses,
    overallScore,
    technicalScore,
    communicationScore,
    confidenceScore,
    evaluationSource: 'rubric-engine',
    overallFeedback:
      overallScore >= 75
        ? `Strong ${interview.interviewType} interview performance for ${interview.targetRole}. Your explanations show solid clarity and readiness.`
        : `Completed ${interview.interviewType} mock interview with ${overallScore}%. Focus on structured answers with deeper technical trade-offs and STAR examples.`,
    strengths:
      responses.filter((r) => r.score >= 70).map((r) => `Solid answer on Q${r.questionIndex}`) ||
      ['Completed interview simulation'],
    improvements: [
      'Use concrete metrics and architecture terms when explaining projects.',
      'For HR/Behavioral questions, structure every answer using Situation -> Task -> Action -> Result.',
    ],
  };
};

module.exports = { generateInterviewQuestions, evaluateInterviewSession };

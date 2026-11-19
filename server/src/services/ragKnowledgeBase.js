/**
 * Domain Knowledge Base for StudentPulse AI
 * Grounded in the project slides, technical curriculum, and career readiness specifications.
 */

const projectKnowledge = [
  {
    topic: 'Project Overview & Mission',
    keywords: ['studentpulse', 'project', 'about', 'team', 'mca', 'mission', 'objective', 'overview', 'tagline'],
    content: `StudentPulse AI is an academic MCA MSE-1 Project-Based Learning platform designed by Broja kishor (2628mca0247), Harsh Shukla (2628mca0141), Ayush Bhatt (2628mca0093), and Harsh Kumar Singh (2628mca0250).
Tagline: "Bridging the Student Career-Readiness Gap with AI-Powered Skill Profiling & Roadmaps".
Core Objective: Help students understand their current technical skills, identify exact skill gaps against industry benchmarks, select career paths, follow personalized learning roadmaps, and track their career preparation progress over time.`,
  },
  {
    topic: 'Career Readiness Scoring Algorithm',
    keywords: ['readiness score', 'how is score calculated', 'algorithm', 'formula', 'calculation', 'readiness', 'metrics', 'score'],
    content: `Career Readiness in StudentPulse AI is calculated using a transparent, explainable scoring formula:
Overall Readiness Score = (Proficiency Match % * 0.40) + (Mandatory Skill Coverage % * 0.35) + (Roadmap Task Execution % * 0.25).
- Skill Coverage: The ratio of mandatory skills for your chosen career that you have actually assessed.
- Proficiency Match: The weighted average of your test scores relative to the required benchmark score for each skill.
- Roadmap Progress: The percentage of actionable learning tasks you have marked completed in your roadmap.
Levels:
- 85-100%: Industry Ready & Placement Qualified
- 65-84%: Proficient & Interview Ready
- 40-64%: Developing Competencies
- 0-39%: Beginning Preparation`,
  },
  {
    topic: 'Skill Gap Analysis Methodology',
    keywords: ['skill gap', 'gap analysis', 'gap', 'strong skills', 'partial skills', 'missing skills', 'deficits'],
    content: `Skill Gap Analysis compares the student's evaluated assessment scores against the industry benchmark requirement of their target career path:
1. Strong Skills: Skills where the student's assessed score meets or exceeds the career benchmark requirement (Gap = 0%).
2. Partially Developed Skills: Skills where the student has taken an assessment, but their score is below the required benchmark. These are assigned High/Medium priority based on the point deficit.
3. Missing Skills: Mandatory or recommended skills for the target career that the student has not yet assessed or has a 0% baseline score.
Each identified gap includes actionable recommendations and prioritized learning milestones in the personalized roadmap.`,
  },
  {
    topic: 'Supported Career Paths',
    keywords: ['career', 'careers', 'career path', 'roles', 'full stack', 'frontend', 'backend', 'java', 'python', 'data analyst'],
    content: `StudentPulse AI supports 6 primary industry career profiles tailored for MCA & engineering graduates:
1. Full Stack Developer: Requires JavaScript (Advanced), React (Intermediate), HTML/CSS, SQL, Database Management, Data Structures, and Problem Solving.
2. Frontend Developer: Deep focus on JavaScript, React (Advanced), Semantic HTML5, CSS Grid/Flexbox/Tailwind, and UI Problem Solving.
3. Backend Developer: Strong focus on Server Architecture, JavaScript/Node.js, Advanced SQL, Relational/NoSQL Database Management, and Data Structures.
4. Java Developer: Focuses on Java (OOP, Collections, Multithreading, JVM), Spring Boot concepts, Relational SQL, Database Management, and Data Structures.
5. Python Developer: Core Python, AsyncIO, REST APIs (FastAPI/Django), SQL, Database Management, and Data Structures.
6. Data Analyst: Advanced SQL (Window functions, CTEs), Python (Pandas/NumPy), Database Management, and Quantitative Problem Solving.`,
  },
  {
    topic: 'Assessment System & Proficiency Tiers',
    keywords: ['assessment', 'test', 'quiz', 'proficiency', 'novice', 'beginner', 'intermediate', 'advanced', 'expert', 'evaluation'],
    content: `StudentPulse AI assessments feature structured multi-difficulty question banks (Beginner, Intermediate, Advanced) across 10 core technical domains:
- HTML, CSS, JavaScript, React, Java, Python, SQL, Database Management, Data Structures, Problem Solving.
Proficiency tiers:
- Novice: 0% - 29%
- Beginner: 30% - 49%
- Intermediate: 50% - 69%
- Advanced: 70% - 84%
- Expert: 85% - 100%
Results automatically update the student's Skill Profile and trigger an updated Skill Gap Report.`,
  },
  {
    topic: 'Personalized Roadmap Phases',
    keywords: ['roadmap', 'learning path', 'phases', 'tasks', 'schedule', 'plan', 'how to learn'],
    content: `Personalized Roadmaps are dynamically constructed into 4 structured phases:
Phase 1: Foundation & Priority Deficit Resolution (Addresses the top missing and high-gap mandatory skills).
Phase 2: Core Specialization & Framework Mastery (Hands-on practical coding labs and algorithmic problem-solving drills).
Phase 3: Industry Capstone & Real-World Engineering (End-to-end full stack application, database performance tuning, cloud deployment).
Phase 4: MCA Placement & Interview Qualification (Technical mock interview review, DSA edge cases, resume skill showcase).`,
  },
  {
    topic: 'Technical Concepts - JavaScript & Frontend',
    keywords: ['javascript', 'closures', 'event loop', 'react', 'hooks', 'virtual dom', 'dom', 'css', 'html'],
    content: `Key technical concepts:
- JavaScript Event Loop: Handles async callbacks via Call Stack, Web APIs, Microtask Queue (Promises), and Macrotask Queue (setTimeout).
- Closures: An inner function that retains access to its lexical outer scope even after the outer function has executed.
- React Hooks: useEffect manages lifecycle and side effects; useMemo caches expensive calculation results; useCallback preserves function references to avoid child re-renders.
- CSS Flexbox vs Grid: Flexbox is 1-dimensional (row or column); Grid is 2-dimensional (rows and columns simultaneously).`,
  },
  {
    topic: 'Technical Concepts - Backend & Database',
    keywords: ['sql', 'database', 'acid', 'normalization', 'b-tree', 'transactions', 'joins', 'nosql', 'mongodb'],
    content: `Key backend & database concepts:
- ACID Transactions: Atomicity (all or nothing), Consistency (preserves invariants), Isolation (concurrent safety), Durability (survives crashes).
- Normalization: 1NF (atomic columns), 2NF (no partial key dependencies), 3NF (no transitive dependencies on candidate keys).
- SQL Joins: INNER (exact match), LEFT (all left records + matched right records), RIGHT (all right records + matched left records), FULL (all records from both).
- B+Tree Indexes: High fan-out search trees designed to minimize disk I/O reads by storing multiple keys per disk block page.`,
  },
];

/**
 * Retrieves relevant knowledge snippets based on query keywords
 */
const searchKnowledgeBase = (queryText) => {
  if (!queryText) return [];
  const normalized = queryText.toLowerCase();
  const words = normalized.split(/\W+/).filter((w) => w.length > 2);

  const scoredEntries = projectKnowledge.map((entry) => {
    let score = 0;
    entry.keywords.forEach((kw) => {
      if (normalized.includes(kw)) score += 3;
    });
    words.forEach((w) => {
      if (entry.content.toLowerCase().includes(w)) score += 1;
    });
    return { ...entry, relevanceScore: score };
  });

  return scoredEntries
    .filter((e) => e.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, 3);
};

module.exports = { projectKnowledge, searchKnowledgeBase };

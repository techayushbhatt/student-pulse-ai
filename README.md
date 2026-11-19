# 🎓 StudentPulse AI

> **Bridging the Student Career-Readiness Gap with AI-Powered Skill Profiling & Roadmaps**  
> *MCA MSE-1 Project-Based Learning Academic Major Project*  
> *Industry Track Initiative in association with SmartBridge*

---

## 👥 Project Team

| Student Name | Registration / Roll No | Role |
| :--- | :--- | :--- |
| **Broja kishor** | `2628mca0247` | Full-Stack & UI/UX Design |
| **Harsh Shukla** | `2628mca0141` | Backend Architecture & Database Design |
| **Ayush Bhatt** | `2628mca0093` | AI/ML Service & RAG Knowledge Base |
| **Harsh Kumar Singh** | `2628mca0250` | Quality Assurance & Assessment Engineering |

---

## 📌 Problem Statement & 5W Framework

Empirical academic surveys highlight that **over 78% of graduating MCA and engineering students cannot accurately self-assess their technical competency** against real-world industry benchmarks.

- **Who:** Final-year MCA and technical students preparing for industry transitions.
- **What:** Absence of an objective, data-driven system to benchmark technical skills and generate structured roadmaps.
- **When:** During the critical academic-to-industry recruitment transition.
- **Where:** Universities and colleges seeking to augment placement readiness.
- **Why:** Students graduate underprepared, missing role-specific technical competencies required by top employers.

---

## 🌟 Key Application Features

1. **Authentication & Authorization**
   - Secure student registration, password hashing via `bcryptjs`, and stateless JWT tokens.
   - Protected REST API endpoints with granular user ownership checks.

2. **Personalized Student Dashboard**
   - Real metrics calculated directly from database records (no hardcoded fake statistics).
   - Multi-factor **Career Readiness Index** with transparent breakdown (40% Proficiency Match + 35% Skill Coverage + 25% Roadmap Progress).
   - Intuitive onboarding guidance for new students.

3. **Standardized Technical Skill Assessments**
   - 10 Technical Domains: `JavaScript`, `React`, `HTML`, `CSS`, `SQL`, `Database Management`, `Java`, `Python`, `Data Structures`, `Problem Solving`.
   - Realistic multi-difficulty question banks with sanitized client endpoints (correct options are stripped from test deliveries).
   - Comprehensive post-test review detailing student choices, correct answers, and conceptual explanations.

4. **Career Goal Selection**
   - 6 Curated Career Pathways: Full Stack Developer, Frontend Developer, Backend Developer, Java Developer, Python Developer, Data Analyst.
   - Transparent compensation benchmarks, demand tiers, and required skill profiles.

5. **Quantitative Skill Gap Analysis**
   - Mathematical comparison of assessed proficiency against required benchmark scores.
   - Classification into **Strong Skills** (benchmark satisfied), **Partially Developed Skills** (deficit score identified), and **Missing Skills** (unassessed).
   - Priority recommendations and roadmap generation triggers.

6. **Dynamic Personalized Learning Roadmap**
   - 4-Phase structured curriculum:
     - *Phase 1: Foundation & Priority Deficit Resolution*
     - *Phase 2: Core Specialization & Applied Labs*
     - *Phase 3: Industry Capstone Project*
     - *Phase 4: Placement & Technical Interview Qualification*
   - Interactive checkbox tracking with live recalculation of the student's Career Readiness Index.
   - Verified resource links (MDN, FreeCodeCamp, LeetCode, GitHub).

7. **Domain-Grounded AI Career Assistant**
   - Context-aware chatbot grounded with the student's live database profile (target career, readiness score, assessed skills, identified deficits).
   - Structured RAG knowledge base covering curriculum and technical concepts.
   - Direct integration with Google Gemini API with fallback to grounded local reasoning engine.

8. **Python Scikit-Learn Predictive Intelligence**
   - Dedicated Python microservice running Random Forest regression and K-Means clustering.
   - Predicts career readiness probability and clusters students into peer cohorts (`Fast-Track Achiever`, `Core Competency Builder`, `Foundation Starter`).

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React Icons |
| **Backend** | Node.js, Express.js, REST API Architecture, JWT, bcryptjs, Helmet, CORS, Express-Rate-Limit |
| **Database** | MongoDB, Mongoose ODM (Zero-config embedded In-Memory MongoDB + MongoDB Atlas support) |
| **AI / ML** | Python 3, Flask, Scikit-learn (RandomForest, KMeans), Google Gemini 1.5 Flash API, RAG Knowledge Base |
| **DevOps** | Git, Vercel/Netlify (Frontend), Render/Railway (Backend & AI Microservice) |

---

## 📊 Database Collections Schema

```
Users                   -> Account credentials, role, degree, college, graduation year
StudentProfiles         -> Reference to User & CareerPath, readiness score, pace, URLs
CareerPaths             -> Slugs, demand tiers, salary ranges, required skill benchmarks
AssessmentQuestions     -> Skill domain, difficulty, topic, code snippets, options, explanations
AssessmentAttempts      -> Student attempt records, scores, weak/strong topics, evaluated answers
SkillProfiles           -> Consolidated student skills, score percentages, proficiency tiers
SkillGapReports         -> Quantitative deficits, coverage %, strong/partial/missing counts
LearningRoadmaps        -> Active 4-phase curricula, total tasks, completed tasks, progress %
ChatConversations       -> Student session metadata
ChatMessages            -> User questions and assistant advice with context snapshots
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)

### 2. Fast Demo Account
To test the application immediately without registration:
- **Email:** `harsh.shukla@mca.edu`
- **Password:** `StudentPulse2026!`
*(Or click the "Fill Demo Credentials" button on the Sign In page!)*

---

### 3. Running the Backend Server
```bash
cd server
npm install
npm start
```
- **Backend Port:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`
- *Note:* If no `MONGODB_URI` is provided in `.env`, the server automatically spins up an embedded in-memory MongoDB instance.

### 4. Running the Python AI Microservice (Optional)
```bash
cd ai_service
pip install -r requirements.txt
python app.py
```
- **AI Microservice Port:** `http://localhost:5001`
- **Health Check:** `http://localhost:5001/health`

### 5. Running the Frontend Client
```bash
cd client
npm install
npm run dev
```
- **Frontend Port:** `http://localhost:5173`

---

## 🧪 Automated Testing

StudentPulse AI includes an automated end-to-end test suite (`test_e2e.js`) validating all 16 core requirements:

```bash
node test_e2e.js
```

**Results:**
```
✅ PASS: Backend API Health Check (/api/health)
✅ PASS: Student Registration & JWT Generation (/api/auth/register)
✅ PASS: Protected Route Auth Check (/api/auth/me)
✅ PASS: Retrieve Career Catalog (/api/careers)
✅ PASS: Set Career Goal to "Full Stack Developer" (/api/careers/select)
✅ PASS: Retrieve Assessment Questions without exposing answers (/api/assessments/javascript)
✅ PASS: Security: Correct Option Id hidden from client
✅ PASS: Submit Assessment & Validate Score: 25% (Novice)
✅ PASS: Retrieve Granular Attempt Review with Explanations (/api/assessments/results/:id)
✅ PASS: Compute Skill Gap Analysis for Full Stack Developer (/api/skills/gap-analysis)
✅ PASS: Personalized 4-Phase Learning Roadmap (/api/roadmaps)
✅ PASS: Task Marked Completed: "Master React Fundamentals" (8% roadmap progress)
✅ PASS: ML Predictive Intelligence: Cohort "Core Competency Builder" (Score: 36.1%)
✅ PASS: AI Career Assistant Grounded Contextual Reply (/api/chat/message)
✅ PASS: Conversation History Persistence in MongoDB (/api/chat/history)
✅ PASS: Dashboard Overview Consolidated Metrics (Score: 9%)

🏁 Test Results: 16 PASSED | 0 FAILED
```

---

## 🔒 Security Measures

- **No Plaintext Passwords:** Passwords hashed with `bcryptjs` (salt rounds: 10).
- **Client Security:** API keys, database credentials, and assessment answer keys are never exposed in frontend code.
- **Route Protection:** JWT tokens verified on all student mutation and retrieval endpoints.
- **Input Sanitization & Rate Limiting:** `express-rate-limit` protects against brute-force attempts; `helmet` secures HTTP headers.

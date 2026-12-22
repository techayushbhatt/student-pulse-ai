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

Many graduating MCA and engineering students lack an objective, structured way to benchmark their technical competencies against real-world hiring expectations.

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
   - 18+ Curated Career Pathways across Web/Full Stack, Backend, AI/ML, Data Science, Core SDE, Cloud/DevOps, Cybersecurity, Mobile, QA, and DBA — plus an AI-assisted **Custom Career Goal Builder**.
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
| **Frontend** | React 18, Vite, Tailwind CSS, Recharts, React Router v6, Axios, Lucide React Icons |
| **Backend** | Node.js, Express.js, REST API Architecture, JWT, bcryptjs, Multer, pdf-parse, Mammoth, Nodemailer |
| **Database** | MongoDB, Mongoose ODM (Local MongoDB / MongoDB Atlas + embedded In-Memory fallback) |
| **AI / ML** | Python 3, Flask, Scikit-learn / NumPy ML Engine, Google Gemini (`gemini-3.5-flash-lite`), Web Speech API |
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

### 2. Running Locally

#### Backend Server
```bash
cd server
npm install
# Configure server/.env (see server/.env.example for MongoDB, JWT, Gemini, Brevo)
npm start
```
- **Backend Port:** `http://localhost:5000`
- **Health Check:** `http://localhost:5000/api/health`

#### Python AI Microservice
```bash
cd ai_service
pip install -r requirements.txt
python app.py
```
- **AI Microservice Port:** `http://localhost:5001`
- **Health Check:** `http://localhost:5001/health`

#### Frontend Client
```bash
cd client
npm install
npm run dev
```
- **Frontend Port:** `http://localhost:5173`

---

## ☁️ Production Deployment Guide

1. **Database (MongoDB Atlas):**
   - Create a free MongoDB Atlas cluster, allow network access (`0.0.0.0/0` for Render), and copy the connection string as `MONGODB_URI`.
2. **Backend + Python ML Service (Render Blueprint via `render.yaml`):**
   - Connect your GitHub repository in Render → **New → Blueprint** (reads root `render.yaml`).
   - Fill secrets in Render dashboard: `MONGODB_URI`, `GEMINI_API_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, and `CLIENT_URL` (your deployed Vercel URL).
3. **Frontend (Vercel / Netlify):**
   - Import the `client` directory (`Build Command: npm run build`, `Output Directory: dist`).
   - Set environment variable `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api`.
   - `client/vercel.json` and `client/public/_redirects` handle client-side SPA routing rewrites automatically.

---

## 🧪 Automated Testing

StudentPulse AI includes an automated end-to-end test suite (`test_e2e.js`) validating all 37 assertions across authentication (Email OTP), career paths, custom goals, 70 MCQs, unlimited study search, resume PDF audit, mock interviews, placement jobs, ML predictions, AI Mentor, and Admin CRUD:

```bash
node test_e2e.js
# Final Run: 37 PASSED | 0 FAILED
```

---

## 🔒 Security Measures

- **No Plaintext Passwords:** Passwords hashed with `bcryptjs` (salt rounds: 10).
- **Client Security:** API keys, database credentials, and assessment answer keys are never exposed in frontend code.
- **Route Protection:** JWT tokens verified on all student mutation and retrieval endpoints.
- **Input Sanitization & Rate Limiting:** `express-rate-limit` protects against brute-force attempts; `helmet` secures HTTP headers.

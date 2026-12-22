# StudentPulse AI — REST API Specification

All backend endpoints are prefixed with `/api`. Protected routes require the HTTP header:
`Authorization: Bearer <jwt_token>`

---

## 1. Authentication & Security Endpoints

### `POST /api/auth/register`
Creates a new student account (with hashed password and optional mobile number) and `StudentProfile`.

### `POST /api/auth/login`
**Step 1 of 2-Step Auth:** Validates email (or saved mobile number) and password, creates an `OtpVerification` session (5-minute TTL, HMAC-SHA256 hashed 6-digit OTP), and dispatches OTP via `email` (Gmail SMTP) or `phone` (Twilio SMS / local sandbox fallback when gateway keys are not set).

### `POST /api/auth/verify-otp`
**Step 2 of 2-Step Auth:** Validates `{ otpSessionId, otp }` (max 5 attempts) and issues the JWT authentication token.

### `POST /api/auth/resend-otp`
Resends a fresh 6-digit OTP or switches the active session between `email` and `phone`.

### `GET /api/auth/me` *(Protected)*
Fetches the currently authenticated user object and associated `StudentProfile`.

### `PUT /api/auth/change-password` *(Protected)*
Verifies current password and securely hashes/saves the new password.

---

## 2. Student Profile Endpoints

### `GET /api/students/profile` *(Protected)*
Retrieves student profile, target career reference, and learning preferences.

### `PUT /api/students/profile` *(Protected)*
Updates personal info, mobile number, bio, GitHub/LinkedIn URLs, and study pace (`preferredStudyHoursPerWeek`).

---

## 3. Career Goals Endpoints

### `GET /api/careers`
Retrieves all 6 curated career profiles with demand levels, salary benchmarks, and required skills.

### `GET /api/careers/:id`
Retrieves a career profile by MongoDB ObjectId or slug.

### `POST /api/careers/select` *(Protected)*
Sets the target career goal, computes skill gaps, and builds the personalized 4-phase roadmap.

---

## 4. Smart Assessment Endpoints

### `GET /api/assessments` *(Protected)*
Returns all 10 testable technical skills with the student's current score and question counts (50+ MCQs total).

### `GET /api/assessments/mixed/role-quiz` *(Protected)*
Builds a Goal-Aligned Mixed Placement Mock Quiz across the student's target career requirements.

### `GET /api/assessments/:skill` *(Protected)*
Fetches questions for a skill (supports optional `?difficulty=Beginner|Intermediate|Advanced`). Correct answers and explanations are stripped from client payloads.

### `POST /api/assessments/submit` *(Protected)*
Grades answers, persists `AssessmentAttempt`, updates `SkillProfile`, and recalculates `SkillGapReport`.

### `GET /api/assessments/results` & `GET /api/assessments/results/:attemptId` *(Protected)*
Retrieves historical attempts and granular question-by-question explanations with topic study links.

---

## 5. Skill Analysis, Resume & ML Endpoints

### `GET /api/skills/profile` & `GET /api/skills/gap-analysis` *(Protected)*
Returns evaluated skills and Strong / Partial / Missing gap analysis.

### `POST /api/skills/recommend-from-resume` *(Protected)*
Accepts text or `multipart/form-data` (`resumeFile` PDF/DOCX/TXT) to discover Top 3 best-fit Career Goals.

### `POST /api/skills/apply-goal-and-analyze` *(Protected)*
Applies a chosen/discovered career goal and immediately returns the generated gap report and roadmap.

### `POST /api/skills/analyze-resume` & `GET /api/skills/resume-analysis` *(Protected)*
Parses PDF/DOCX/TXT resumes or pasted text, calculates ATS Match Score, performs 6-section audit, suggests additions, generates Before/After bullet rewrites, and saves results on `StudentProfile`.

### `GET /api/skills/predictive-insights` *(Protected)*
Calls Python AI microservice on port `5001` (with seamless Node fallback) for readiness prediction and cohort clustering.

---

## 6. Courses, Study Material & Roadmaps

### `POST /api/roadmaps/generate`, `GET /api/roadmaps`, `GET /api/roadmaps/:id` *(Protected)*
Generates and retrieves personalized 4-phase roadmaps with multi-resource YouTube, docs, practice links, study strategies, and milestone targets.

### `PATCH /api/roadmaps/tasks/:taskId` *(Protected)*
Toggles task completion, updates roadmap progress %, and recalculates readiness score.

### `GET /api/roadmaps/resources` *(Protected)*
Returns the full 10-skill, 50-topic Study Material catalog with quick revision cheat sheets and direct YouTube lecture links.

---

## 7. AI Mock Interviews

### `POST /api/interviews/start` *(Protected)*
Initializes a 5-question `Technical`, `Non-Technical / HR`, or `Mixed` interview session for the target role.

### `POST /api/interviews/:id/submit` *(Protected)*
Evaluates text and voice-transcribed answers, returning Overall, Technical, Communication, and Confidence scores plus per-question ideal answers.

### `GET /api/interviews/history` & `GET /api/interviews/:id` *(Protected)*
Retrieves completed mock interview reports.

---

## 8. Job Updates & Placement Feed

### `GET /api/jobs` *(Protected)*
Returns curated academic/industry job and internship listings ranked by personalized skill match % and readiness qualification (supports `type`, `workMode`, `search`, `bookmarkedOnly`).

### `POST /api/jobs/:id/bookmark` & `POST /api/jobs/:id/apply` *(Protected)*
Persists saved bookmarks and application tracking per student in MongoDB.

---

## 9. AI Career Mentor & Dashboard

### `POST /api/chat/message`, `GET /api/chat/history`, `DELETE /api/chat/history` *(Protected)*
Grounded conversational mentorship powered by Gemini (`gemini-3.5-flash-lite`) + MongoDB context + RAG knowledge base fallback.

### `GET /api/dashboard/overview` *(Protected)*
Consolidated analytics payload including `assessmentTrend`, `skillGaps`, `roadmap`, `mockInterviews`, `resumeSummary`, and `savedJobsCount`.

# StudentPulse AI — REST API Specification

All backend endpoints are prefixed with `/api`. Protected routes require the HTTP header:
`Authorization: Bearer <jwt_token>`

---

## 1. Authentication Endpoints

### `POST /api/auth/register`
Creates a new student account and associated `StudentProfile`.
- **Request Body:**
  ```json
  {
    "name": "Harsh Shukla",
    "email": "harsh.shukla@mca.edu",
    "password": "Password123!",
    "college": "Department of Computer Applications",
    "degree": "MCA",
    "graduationYear": 2026
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Student account registered successfully.",
    "token": "eyJhbGciOi...",
    "user": { "id": "...", "name": "...", "email": "...", "degree": "MCA" }
  }
  ```

### `POST /api/auth/login`
Authenticates existing student and issues a JWT token.
- **Request Body:**
  ```json
  {
    "email": "harsh.shukla@mca.edu",
    "password": "Password123!"
  }
  ```
- **Response (200 OK):** Returns JWT token and sanitized user profile.

### `GET /api/auth/me` *(Protected)*
Fetches currently authenticated user object and associated `StudentProfile`.

---

## 2. Student Profile Endpoints

### `GET /api/students/profile` *(Protected)*
Retrieves student profile, target career reference, and learning preferences.

### `PUT /api/students/profile` *(Protected)*
Updates student preferences, bio, GitHub/LinkedIn URLs, and study velocity.

---

## 3. Career Goals Endpoints

### `GET /api/careers`
Retrieves list of 6 curated career profiles with required skills, demand level, and salary ranges.

### `GET /api/careers/:id`
Retrieves detailed profile by MongoDB ObjectId or slug (`full-stack-developer`, `frontend-developer`, etc.).

### `POST /api/careers/select` *(Protected)*
Sets target career goal for student, immediately running skill gap analysis and generating tailored roadmap.

---

## 4. Assessment Endpoints

### `GET /api/assessments` *(Protected)*
Returns list of all 10 testable technical skills with student's current proficiency level and score.

### `GET /api/assessments/:skill` *(Protected)*
Fetches standardized questions for the requested skill. **Security note:** Correct answer IDs and explanations are stripped from client payload.

### `POST /api/assessments/submit` *(Protected)*
Evaluates student submitted answers against MongoDB question bank.
- **Request Body:**
  ```json
  {
    "skill": "JavaScript",
    "answers": [
      { "questionId": "65b...", "selectedOptionId": "b" }
    ],
    "timeSpentSeconds": 140
  }
  ```
- **Response (200 OK):**
  Calculates score, assigns proficiency tier, creates `AssessmentAttempt`, updates `SkillProfile`, and recalculates `SkillGapReport`.

### `GET /api/assessments/results` *(Protected)*
Fetches student's historical assessment attempts.

### `GET /api/assessments/results/:attemptId` *(Protected)*
Fetches granular question-by-question review including selected option, correct option, and concept explanations.

---

## 5. Skill Analysis & ML Endpoints

### `GET /api/skills/profile` *(Protected)*
Returns all evaluated skills for the student.

### `GET /api/skills/gap-analysis` *(Protected)*
Returns current `SkillGapReport` comparing assessed scores against career benchmark requirements. Categorizes skills into Strong, Partial, and Missing.

### `GET /api/skills/predictive-insights` *(Protected)*
Calls Scikit-learn Python microservice to predict placement readiness, evaluate peer cohort clustering, and calculate feature importances.

---

## 6. Learning Roadmap Endpoints

### `POST /api/roadmaps/generate` *(Protected)*
Regenerates personalized 4-phase roadmap tailored to student's current gaps.

### `GET /api/roadmaps` *(Protected)*
Retrieves student's active roadmap.

### `PATCH /api/roadmaps/tasks/:taskId` *(Protected)*
Toggles task completion (`isCompleted`), recalculates roadmap progress %, and triggers career readiness score update.

---

## 7. AI Assistant Chatbot Endpoints

### `POST /api/chat/message` *(Protected)*
Sends message to domain-grounded career chatbot. Injects authorized student context into prompt.
- **Request Body:**
  ```json
  {
    "message": "What should I learn next for Full Stack?",
    "conversationId": "optional_id"
  }
  ```

### `GET /api/chat/history` *(Protected)*
Fetches active conversation history.

### `DELETE /api/chat/history` *(Protected)*
Clears conversation history.

---

## 8. Dashboard Overview

### `GET /api/dashboard/overview` *(Protected)*
Consolidated payload delivering target career, readiness index, gaps count, roadmap progress, recent attempts, and onboarding guidance.

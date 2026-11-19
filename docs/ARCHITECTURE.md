# StudentPulse AI — System Architecture & Design Specification

> **MCA MSE-1 Project-Based Learning Initiative**  
> **Tagline:** Bridging the Student Career-Readiness Gap with AI-Powered Skill Profiling & Roadmaps  
> **Team:** Broja kishor (2628mca0247), Harsh Shukla (2628mca0141), Ayush Bhatt (2628mca0093), Harsh Kumar Singh (2628mca0250)

---

## 1. Architectural Overview

StudentPulse AI follows a decoupled, three-tier micro-modular architecture designed for academic evaluation and production scalability.

```
       +-------------------------------------------------------+
       |               React.js + Tailwind CSS UI             |
       |  (Vite, React Router, Axios, Lucide Icons, Responsive)|
       +---------------------------+---------------------------+
                                   | (REST API / JWT)
                                   v
       +-------------------------------------------------------+
       |            Node.js / Express.js REST API Server       |
       |  (Helmet, CORS, Rate Limit, Auth Guard, Error Handler)|
       +-------------+---------------------------+-------------+
                     |                           |
                     v                           v
+-------------------------------+   +------------------------------------+
|        MongoDB Database       |   |    Python / Scikit-Learn Engine    |
| (Mongoose ODM, In-Memory/Atlas|   | (RandomForestRegressor, KMeans     |
| 10 Validated Collections)     |   |  Feature Importance & Cohorts)     |
+-------------------------------+   +------------------------------------+
                     |
                     v (Optional External LLM)
       +-----------------------------------------+
       | Google Gemini API / RAG Knowledge Base |
       +-----------------------------------------+
```

---

## 2. Core Models and Algorithms

### A. Explainable Career Readiness Scoring Model
Rather than generating arbitrary random statistics, StudentPulse AI uses a multi-factor formula grounded in actual student accomplishments:

$$\text{Readiness Score} = (\text{Proficiency Match \%} \times 0.40) + (\text{Skill Coverage \%} \times 0.35) + (\text{Roadmap Execution \%} \times 0.25)$$

1. **Mandatory Skill Coverage (35%):**  
   Ratio of required mandatory skills for the chosen career path that the student has taken assessments for.
2. **Proficiency Benchmark Match (40%):**  
   Weighted average attainment score:
   $$\text{Attainment} = \min\left(1.0, \frac{\text{Student Evaluated Score}}{\text{Required Career Benchmark}}\right)$$
3. **Roadmap Task Execution (25%):**  
   Percentage of tasks marked completed in the student's active roadmap.

**Readiness Tiers:**
- `85% - 100%`: Industry Ready & Placement Qualified
- `65% - 84%`: Proficient & Interview Ready
- `40% - 64%`: Developing Competencies
- `0% - 39%`: Beginning Preparation

---

### B. Machine Learning Predictive Intelligence
The Python AI microservice (`ai_service/app.py`) leverages **Scikit-learn**:
- **RandomForestRegressor:** Predicts placement probability and computes feature importances (e.g. Assessment Count, Proficiency Match, Roadmap Progress, Weekly Study Velocity).
- **K-Means Clustering:** Segments students into actionable peer cohorts:
  1. *Foundation Starter (Focus on Mandatory Skills)*
  2. *Core Competency Builder (Accelerate Roadmap Execution)*
  3. *Industry Qualified (Ready for Mock Interviews)*

---

### C. Retrieval-Augmented Generation (RAG) Conversational Advisor
The AI Assistant combines:
1. **Student Context Extraction:** Injects target career, latest test scores, categorized deficits, and roadmap task counts.
2. **Structured Project Knowledge Base:** Indexed concepts covering the 5W framework, JavaScript event loop, CSS Grid, SQL joins, ACID properties, and technical interview questions.
3. **Dual Execution Engine:**
   - Active Google Gemini 1.5 Flash when `GEMINI_API_KEY` is configured.
   - Built-in grounded contextual reasoning engine ensuring 100% uptime and zero hallucinations even offline.

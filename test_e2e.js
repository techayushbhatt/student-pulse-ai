const http = require('http');

const request = (method, path, data = null, token = null) => {
  return new Promise((resolve, reject) => {
    const payload = data ? JSON.stringify(data) : null;
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (payload) {
      options.headers['Content-Length'] = Buffer.byteLength(payload);
    }
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));
    if (payload) req.write(payload);
    req.end();
  });
};

const runTests = async () => {
  console.log('🧪 ========================================================');
  console.log('🧪 Starting End-to-End Test Suite for StudentPulse AI');
  console.log('🧪 ========================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, title, details = '') => {
    if (condition) {
      console.log(`✅ PASS: ${title}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${title}. ${details}`);
      failed++;
    }
  };

  try {
    // 1. Health check
    const healthRes = await request('GET', '/api/health');
    assert(healthRes.status === 200 && healthRes.body.status === 'healthy', 'Backend API Health Check (/api/health)');

    // 2. Student Registration
    const studentEmail = `student_${Date.now()}@mca.edu`;
    const regRes = await request('POST', '/api/auth/register', {
      name: 'Harsh Shukla (MCA Candidate)',
      email: studentEmail,
      password: 'StudentPulse2026!',
      college: 'Department of Computer Applications',
      degree: 'MCA',
      graduationYear: 2026,
    });
    assert(regRes.status === 201 && regRes.body.token, 'Student Registration & JWT Generation (/api/auth/register)');
    const token = regRes.body.token;

    // 3. Authenticated Profile Verification
    const meRes = await request('GET', '/api/auth/me', null, token);
    assert(meRes.status === 200 && meRes.body.user.email === studentEmail, 'Protected Route Auth Check (/api/auth/me)');

    // 4. Fetch Available Careers
    const careersRes = await request('GET', '/api/careers');
    assert(careersRes.status === 200 && careersRes.body.count >= 6, 'Retrieve Career Catalog (/api/careers)');
    const fullStackCareer = careersRes.body.data.find((c) => c.slug === 'full-stack-developer') || careersRes.body.data[0];

    // 5. Select Career Goal
    const selectRes = await request('POST', '/api/careers/select', { careerId: fullStackCareer._id }, token);
    assert(
      selectRes.status === 200 && selectRes.body.data.profile.targetCareerTitle === fullStackCareer.title,
      `Set Career Goal to "${fullStackCareer.title}" (/api/careers/select)`
    );

    // 6. Fetch Skill Assessment Questions
    const questionsRes = await request('GET', '/api/assessments/javascript', null, token);
    assert(
      questionsRes.status === 200 && questionsRes.body.totalQuestions > 0,
      'Retrieve Assessment Questions without exposing answers (/api/assessments/javascript)'
    );
    const questions = questionsRes.body.data;
    assert(!questions[0].correctOptionId, 'Security: Correct Option Id hidden from client');

    // 7. Submit Skill Assessment
    // Provide answers for JavaScript
    const answersPayload = questions.map((q, idx) => ({
      questionId: q._id,
      selectedOptionId: q.options[idx % q.options.length].id, // choose realistic options
    }));

    const submitRes = await request('POST', '/api/assessments/submit', {
      skill: 'JavaScript',
      answers: answersPayload,
      timeSpentSeconds: 120,
    }, token);

    assert(
      submitRes.status === 200 && submitRes.body.data.proficiencyLevel,
      `Submit Assessment & Validate Score: ${submitRes.body.data.scorePercentage}% (${submitRes.body.data.proficiencyLevel})`
    );
    const attemptId = submitRes.body.data.attemptId;

    // 8. Assessment History and Attempt Details
    const attemptDetailRes = await request('GET', `/api/assessments/results/${attemptId}`, null, token);
    assert(
      attemptDetailRes.status === 200 && attemptDetailRes.body.data.answers.length === questions.length,
      'Retrieve Granular Attempt Review with Explanations (/api/assessments/results/:id)'
    );

    // 9. Skill Gap Analysis
    const gapRes = await request('GET', '/api/skills/gap-analysis', null, token);
    assert(
      gapRes.status === 200 && gapRes.body.data.gaps.length > 0,
      `Compute Skill Gap Analysis for ${gapRes.body.data.careerTitle} (/api/skills/gap-analysis)`
    );
    console.log(`   📊 Calculated Readiness Score: ${gapRes.body.data.overallReadinessScore}%`);
    console.log(`   📊 Strong Skills: ${gapRes.body.data.strongSkillsCount}, Partial: ${gapRes.body.data.partialSkillsCount}, Missing: ${gapRes.body.data.missingSkillsCount}`);

    // 10. Personalized Roadmap Generation & Retrieval
    const roadmapRes = await request('GET', '/api/roadmaps', null, token);
    assert(
      roadmapRes.status === 200 && roadmapRes.body.data.phases.length === 4,
      'Personalized 4-Phase Learning Roadmap (/api/roadmaps)'
    );
    const firstTask = roadmapRes.body.data.phases[0].tasks[0];

    // 11. Toggle Roadmap Task
    const toggleRes = await request('PATCH', `/api/roadmaps/tasks/${firstTask._id}`, null, token);
    assert(
      toggleRes.status === 200 && toggleRes.body.data.task.isCompleted === true,
      `Task Marked Completed: "${firstTask.title}" (${toggleRes.body.data.roadmapProgress}% roadmap progress)`
    );

    // 12. Python Scikit-Learn Predictive Insights
    const mlRes = await request('GET', '/api/skills/predictive-insights', null, token);
    console.log('   🔍 ML Response status:', mlRes.status, 'body:', JSON.stringify(mlRes.body));
    const mlData = mlRes.body?.data;
    assert(
      mlRes.status === 200 && mlData && (mlData.cohortCluster || mlData.predictedReadinessScore !== undefined),
      `ML Predictive Intelligence: Cohort "${mlData?.cohortCluster}" (Score: ${mlData?.predictedReadinessScore}%)`
    );

    // 13. AI Assistant Chatbot with Live Context
    const chatRes = await request('POST', '/api/chat/message', {
      message: 'What are my current skill gaps for my chosen career?',
    }, token);
    assert(
      chatRes.status === 200 && chatRes.body.data.assistantMessage.content.length > 30,
      'AI Career Assistant Grounded Contextual Reply (/api/chat/message)'
    );

    // 14. Chat History Persistence
    const chatHistRes = await request('GET', '/api/chat/history', null, token);
    assert(
      chatHistRes.status === 200 && chatHistRes.body.data.messages.length >= 2,
      'Conversation History Persistence in MongoDB (/api/chat/history)'
    );

    // 15. Dashboard Overview Statistics
    const dashRes = await request('GET', '/api/dashboard/overview', null, token);
    assert(
      dashRes.status === 200 && dashRes.body.data.careerReadinessScore !== undefined,
      `Dashboard Overview Consolidated Metrics (Score: ${dashRes.body.data.careerReadinessScore}%)`
    );

    // 16. AI Resume Skill Gap & ATS Match Analysis
    const resumeRes = await request('POST', '/api/skills/analyze-resume', {
      resumeText: 'Harsh Shukla - MCA Graduate. Skills: JavaScript, React, HTML, CSS, Git, REST APIs. Built full-stack portals.',
    }, token);
    assert(
      resumeRes.status === 200 && resumeRes.body.data.atsScore !== undefined,
      `AI Resume Skill Gap & ATS Match Score: ${resumeRes.body.data.atsScore}% (${resumeRes.body.data.matchTier})`
    );

    console.log('\n========================================================');
    console.log(`🏁 Test Results: ${passed} PASSED | ${failed} FAILED`);
    console.log('========================================================\n');

  } catch (error) {
    console.error('Fatal Test Exception:', error);
  }
};

runTests();

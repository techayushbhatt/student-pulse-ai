/**
 * Comprehensive End-to-End Integration Test Suite for StudentPulse AI
 * Verifies all core modules, Admin Placement Cell, OTP flows, ML analytics, OCR/PDF, and Jobs.
 */

const API_BASE = 'http://127.0.0.1:5000/api';

const callApi = async (method, path, body = null, token = null) => {
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: payload,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, body: data };
};

const runTests = async () => {
  console.log('🧪 ========================================================');
  console.log('🧪 Starting Full E2E Test Suite for StudentPulse AI');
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
    // 1. Health, ML Service & Security Checks
    const healthRes = await callApi('GET', '/health');
    assert(healthRes.status === 200 && healthRes.body?.status === 'healthy', 'Backend Health Check (/api/health)');

    const mlHealthRes = await fetch('http://127.0.0.1:5001/health');
    const mlHealth = await mlHealthRes.json();
    assert(
      mlHealthRes.status === 200 && mlHealth.trainingSamples >= 40 && typeof mlHealth.r2Score === 'number',
      `Python ML Service Health (${mlHealth.trainingSamples} profiles, R²=${mlHealth.r2Score})`
    );

    const feRes = await fetch('http://localhost:5173/');
    assert(feRes.status === 200, 'Frontend Vite Server Check (http://localhost:5173/)');

    const unauthRes = await callApi('GET', '/dashboard/overview');
    assert(unauthRes.status === 401, 'Protected API rejects unauthenticated access (401)');

    // 2. Demo Student 2-Step Email OTP Login (Login -> Resend Email OTP -> Verify)
    const loginStep1 = await callApi('POST', '/auth/login', {
      email: 'harsh.shukla@mca.edu',
      password: 'StudentPulse2026!',
    });
    assert(
      loginStep1.status === 200 && loginStep1.body?.requiresOtp === true && loginStep1.body?.data?.channel === 'email' && !loginStep1.body?.token,
      'Demo Student Login Step 1 (Email OTP session created without premature JWT)'
    );

    const resentOtp = await callApi('POST', '/auth/resend-otp', {
      otpSessionId: loginStep1.body.data.otpSessionId,
    });
    assert(resentOtp.status === 200 && resentOtp.body?.data?.channel === 'email', 'Email OTP resend works cleanly');

    const verifyOtp = await callApi('POST', '/auth/verify-otp', {
      otpSessionId: resentOtp.body.data.otpSessionId,
      otp: resentOtp.body.data.devOtpPreview,
    });
    assert(
      verifyOtp.status === 200 && verifyOtp.body?.token && verifyOtp.body?.user?.name === 'Harsh Kumar Singh',
      'Demo Student Email OTP Verification & Name Check ("Harsh Kumar Singh")'
    );

    // 3. New Student Signup Email OTP Verification & Clean Empty State
    const studentEmail = `e2e_${Date.now()}@mca.edu`;
    const regStep1 = await callApi('POST', '/auth/register', {
      name: 'E2E Test Student',
      email: studentEmail,
      password: 'StudentPulse2026!',
      college: 'Department of Computer Applications',
      degree: 'MCA',
      graduationYear: 2026,
    });
    assert(
      regStep1.status === 201 && regStep1.body?.requiresOtp === true && regStep1.body?.data?.otpSessionId,
      'New Student Registration triggers OTP verification (/api/auth/register)'
    );

    const regVerify = await callApi('POST', '/auth/verify-otp', {
      otpSessionId: regStep1.body.data.otpSessionId,
      otp: regStep1.body.data.devOtpPreview,
    });
    assert(regVerify.status === 200 && regVerify.body?.token && regVerify.body?.user?.isVerified, 'Signup OTP verified & JWT issued');
    const token = regVerify.body.token;

    const studentAdminBlock = await callApi('GET', '/admin/overview', null, token);
    assert(studentAdminBlock.status === 403, 'Student role blocked from Admin Placement routes (403)');

    const dashEmpty = await callApi('GET', '/dashboard/overview', null, token);
    assert(
      dashEmpty.status === 200 && dashEmpty.body.data.careerReadinessScore === 0 && dashEmpty.body.data.onboarding.needsOnboarding,
      'New Student Dashboard shows 0% onboarding state with no fake stats'
    );

    // 4. Career Discovery from Resume (PDF Upload)
    const minimalPdf = Buffer.from(
      '%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<</Font<</F1 4 0 R>>>>/Contents 5 0 R>>endobj\n4 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n5 0 obj<</Length 74>>stream\nBT /F1 12 Tf 72 720 Td (Harsh Kumar Singh JavaScript React HTML CSS Node MongoDB Git) Tj ET\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000056 00000 n \n0000000111 00000 n \n0000000232 00000 n \n0000000300 00000 n \ntrailer<</Size 6/Root 1 0 R>>\nstartxref\n423\n%%EOF'
    );
    const fdRec = new FormData();
    fdRec.append('resumeFile', new Blob([minimalPdf], { type: 'application/pdf' }), 'resume.pdf');
    const recRes = await callApi('POST', '/skills/recommend-from-resume', fdRec, token);
    assert(recRes.status === 200 && recRes.body.data.recommendations.length === 3, 'PDF Resume Goal Discovery recommends Top 3 careers');
    const topCareerId = recRes.body.data.recommendations[0].careerId;

    // 5. Career Pathways Catalog (>=18 roles) + Custom Career Goal + Apply Career Goal -> Compute Gap & Roadmap
    const careersList = await callApi('GET', '/careers', null, token);
    assert(careersList.status === 200 && careersList.body.data.length >= 18, `Career Pathways Catalog covers ${careersList.body.data.length} tech & MCA roles`);

    const customGoalRes = await callApi('POST', '/careers/custom', {
      title: 'E2E Blockchain Engineer',
      focusArea: 'Solidity, Web3, Node.js',
    }, token);
    assert(customGoalRes.status === 201 && customGoalRes.body.data.career.isCustom, 'Custom Career Goal created & mapped to skill benchmarks');

    const applyRes = await callApi('POST', '/skills/apply-goal-and-analyze', { careerId: topCareerId }, token);
    assert(applyRes.status === 200 && applyRes.body.data.gapReport.gaps.length > 0, 'Apply Goal & Generate Gap Report + 4-Phase Roadmap');

    // 6. Smart Assessments (70-Question Bank + Mixed Quiz + Submit)
    const skillsList = await callApi('GET', '/assessments', null, token);
    const totalQs = skillsList.body.data.reduce((sum, s) => sum + s.totalQuestionsAvailable, 0);
    assert(skillsList.status === 200 && totalQs >= 70, `Smart Assessment Bank populated (${totalQs} MCQs across 10 domains)`);

    const mixedRes = await callApi('GET', '/assessments/mixed/role-quiz', null, token);
    assert(mixedRes.status === 200 && mixedRes.body.data.length >= 5, 'Mixed Goal-Aligned Placement Quiz works');

    const jsQs = await callApi('GET', '/assessments/javascript', null, token);
    assert(jsQs.status === 200 && !jsQs.body.data[0].correctOptionId, 'Assessment questions sanitized without answers');

    const submitRes = await callApi('POST', '/assessments/submit', {
      skill: 'JavaScript',
      answers: jsQs.body.data.map((q) => ({ questionId: q._id, selectedOptionId: 'b' })),
      timeSpentSeconds: 95,
    }, token);
    assert(submitRes.status === 200 && submitRes.body.data.attemptId, 'Assessment Submission & Scoring works');

    // 7. Study Material & Courses (Core + Extended + Unlimited Dynamic Search) + Roadmap Task Toggle
    const catalogRes = await callApi('GET', '/roadmaps/resources', null, token);
    const allTopics = catalogRes.body.data.reduce((acc, s) => acc + (s.topics?.length || 0), 0);
    assert(catalogRes.status === 200 && catalogRes.body.data.length === 10 && allTopics === 50, 'Study Material Core Catalog covers 10 skills & 50 YouTube-linked topics');

    const extCatalogRes = await callApi('GET', '/roadmaps/resources?includeExtended=true', null, token);
    assert(extCatalogRes.status === 200 && extCatalogRes.body.data.length >= 22, `Extended Study Library covers ${extCatalogRes.body.data.length} full subjects`);

    const searchStudyRes = await callApi('GET', '/roadmaps/resources/search?q=Redis%20Caching&deep=true', null, token);
    assert(
      searchStudyRes.status === 200 &&
        searchStudyRes.body?.data?.dynamicStudyPack?.topics?.length >= 3 &&
        searchStudyRes.body?.data?.dynamicStudyPack?.resources?.length >= 3,
      'Unlimited Study Search dynamically generates full Study Pack for custom topic'
    );

    const rmRes = await callApi('GET', '/roadmaps', null, token);
    const taskId = rmRes.body.data.phases[0].tasks[0]._id;
    const toggleRes = await callApi('PATCH', `/roadmaps/tasks/${taskId}`, {}, token);
    assert(toggleRes.status === 200 && toggleRes.body.data.roadmapProgress > 0, 'Roadmap task completion persisted & updated readiness');

    // 8. Dedicated PDF Resume Analyzer
    const fdAnalyze = new FormData();
    fdAnalyze.append('resumeFile', new Blob([minimalPdf], { type: 'application/pdf' }), 'resume.pdf');
    const resumeAudit = await callApi('POST', '/skills/analyze-resume', fdAnalyze, token);
    assert(
      resumeAudit.status === 200 && resumeAudit.body.data.sectionChecks.length === 6 && resumeAudit.body.data.bulletRewrites.length >= 2,
      `AI Resume Analyzer PDF Audit (${resumeAudit.body.data.atsScore}% ATS Match)`
    );

    // 9. AI Mock Interview (Mixed Voice + Text + Speech Metrics)
    const ivStart = await callApi('POST', '/interviews/start', { interviewType: 'Mixed', difficulty: 'Intermediate' }, token);
    assert(ivStart.status === 201 && ivStart.body.data.questions.length === 5, 'AI Mock Interview generated 5 Mixed questions');

    const ivSubmit = await callApi('POST', `/interviews/${ivStart.body.data._id}/submit`, {
      answers: ivStart.body.data.questions.map((q, idx) => ({
        questionIndex: q.index,
        answerText: 'Used modular architecture, clean React hooks, indexed SQL/MongoDB queries, and clear STAR communication.',
        answerMode: idx % 2 === 0 ? 'voice' : 'text',
        durationSeconds: 30,
        wpm: idx % 2 === 0 ? 124 : 0,
        fillerCount: idx % 2 === 0 ? 1 : 0,
      })),
    }, token);
    assert(
      ivSubmit.status === 200 &&
        ivSubmit.body.data.status === 'completed' &&
        ivSubmit.body.data.responses[0].wpm === 124,
      `AI Mock Interview graded (${ivSubmit.body.data.overallScore}%, WPM tracked)`
    );

    // 10. Job Updates & Placement Feed (In-App Apply Note + Live Aggregation)
    const jobsRes = await callApi('GET', '/jobs?includeLive=true', null, token);
    assert(jobsRes.status === 200 && jobsRes.body.data.length >= 8, `Placement Feed returns ${jobsRes.body.data.length} jobs (seed + live)`);
    const jobId = jobsRes.body.data.find((j) => j.source !== 'arbeitnow-live')?._id || jobsRes.body.data[0]._id;
    const bmRes = await callApi('POST', `/jobs/${jobId}/bookmark`, {}, token);
    const applyJobRes = await callApi('POST', `/jobs/${jobId}/apply`, {
      note: 'Completed React and Node projects',
      resumeLink: 'https://github.com/studentpulse',
    }, token);
    assert(bmRes.status === 200 && applyJobRes.status === 200, 'Job bookmark & in-app application metadata persisted');

    // 11. Predictive Insights, AI Career Mentor & Forgot/Reset Password
    const mlRes = await callApi('GET', '/skills/predictive-insights', null, token);
    assert(mlRes.status === 200 && mlRes.body.data.predictedReadinessScore !== undefined, `Predictive Insights (${mlRes.body.source})`);

    const chatRes = await callApi('POST', '/chat/message', { message: 'What are my skill gaps?' }, token);
    assert(chatRes.status === 200 && chatRes.body.data.assistantMessage.content.length > 20, `AI Career Mentor (${chatRes.body.data.source})`);

    const forgotRes = await callApi('POST', '/auth/forgot-password', { email: studentEmail });
    assert(forgotRes.status === 200 && forgotRes.body?.data?.otpSessionId, 'Forgot Password OTP initiated');

    const resetRes = await callApi('POST', '/auth/reset-password', {
      otpSessionId: forgotRes.body.data.otpSessionId,
      otp: forgotRes.body.data.devOtpPreview,
      newPassword: 'ResetPassword2026!',
    });
    assert(resetRes.status === 200, 'Password Reset via OTP succeeded');

    // 12. Admin Placement Cell Verification (Login -> Overview -> CRUD MCQ & Job)
    const adminLogin1 = await callApi('POST', '/auth/login', {
      email: 'admin@studentpulse.edu',
      password: 'AdminPulse2026!',
    });
    assert(adminLogin1.status === 200 && adminLogin1.body?.requiresOtp, 'Admin Login Step 1 OTP issued');

    const adminVerify = await callApi('POST', '/auth/verify-otp', {
      otpSessionId: adminLogin1.body.data.otpSessionId,
      otp: adminLogin1.body.data.devOtpPreview,
    });
    const adminToken = adminVerify.body?.token;
    assert(adminVerify.status === 200 && adminToken && adminVerify.body?.user?.role === 'admin', 'Admin OTP Verified');

    const adminOverview = await callApi('GET', '/admin/overview', null, adminToken);
    assert(adminOverview.status === 200 && adminOverview.body.data.totalStudents >= 1, 'Admin Overview cohort analytics returned');

    const newQ = await callApi('POST', '/admin/questions', {
      skill: 'JavaScript',
      topic: 'Event Loop',
      difficulty: 'Intermediate',
      question: 'E2E Temporary Question: Which queue runs first after sync stack clears?',
      options: [
        { id: 'a', text: 'Macrotask queue' },
        { id: 'b', text: 'Microtask queue' },
        { id: 'c', text: 'Animation frame' },
        { id: 'd', text: 'Worker queue' },
      ],
      correctOptionId: 'b',
      explanation: 'Microtasks (Promises) drain before next macrotask.',
    }, adminToken);
    const delQ = newQ.body?.data?._id ? await callApi('DELETE', `/admin/questions/${newQ.body.data._id}`, null, adminToken) : { status: 500 };
    assert(newQ.status === 201 && delQ.status === 200, 'Admin MCQ Create & Delete CRUD works');

    const newJob = await callApi('POST', '/admin/jobs', {
      title: 'E2E Graduate Engineer',
      company: 'Placement Cell Test Corp',
      location: 'Remote',
      workMode: 'Remote',
      jobType: 'Full-Time',
      salaryLpa: '7 LPA',
      requiredSkills: ['JavaScript', 'React'],
      minReadinessScore: 50,
      applyUrl: 'https://example.com/apply',
      description: 'Temporary E2E placement listing.',
    }, adminToken);
    const delJob = newJob.body?.data?._id ? await callApi('DELETE', `/admin/jobs/${newJob.body.data._id}`, null, adminToken) : { status: 500 };
    assert(newJob.status === 201 && delJob.status === 200, 'Admin Campus Job Create & Delete CRUD works');

    console.log('\n========================================================');
    console.log(`🏁 Test Results: ${passed} PASSED | ${failed} FAILED`);
    console.log('========================================================\n');
    if (failed > 0) process.exit(1);
  } catch (error) {
    console.error('Fatal Test Exception:', error);
    process.exit(1);
  }
};

runTests();

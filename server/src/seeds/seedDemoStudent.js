const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CareerPath = require('../models/CareerPath');
const SkillProfile = require('../models/SkillProfile');
const AssessmentAttempt = require('../models/AssessmentAttempt');
const ChatConversation = require('../models/ChatConversation');
const ChatMessage = require('../models/ChatMessage');
const { calculateSkillGapAnalysis } = require('../services/gapAnalysisEngine');
const { generatePersonalizedRoadmap } = require('../services/roadmapGenerator');

const seedDemoStudent = async () => {
  try {
    const demoEmail = 'harsh.shukla@mca.edu';
    let demoUser = await User.findOne({ email: demoEmail });

    if (!demoUser) {
      console.log('👤 Creating default demo student account (harsh.shukla@mca.edu)...');
      demoUser = await User.create({
        name: 'Harsh Kumar Singh',
        email: demoEmail,
        phone: '+91 9876543210',
        password: 'StudentPulse2026!',
        college: 'Department of Computer Applications',
        degree: 'MCA',
        graduationYear: 2026,
        isVerified: true,
      });
    } else {
      let dirty = false;
      if (demoUser.name !== 'Harsh Kumar Singh') {
        demoUser.name = 'Harsh Kumar Singh';
        dirty = true;
      }
      if (!demoUser.phone) {
        demoUser.phone = '+91 9876543210';
        dirty = true;
      }
      if (demoUser.isVerified === false) {
        demoUser.isVerified = true;
        dirty = true;
      }
      if (dirty) await demoUser.save();
    }

    // Seed Placement Officer / Admin account for Admin Cell management
    const adminEmail = 'admin@studentpulse.edu';
    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      await User.create({
        name: 'Placement Admin',
        email: adminEmail,
        phone: '+91 9800000001',
        password: 'AdminPulse2026!',
        college: 'Placement & Training Cell',
        degree: 'Administration',
        graduationYear: 2026,
        role: 'admin',
        isVerified: true,
      });
    }

    // Find Full Stack Developer Career
    const fullStack = await CareerPath.findOne({ slug: 'full-stack-developer' });
    if (!fullStack) return;

    // Create / Update StudentProfile
    await StudentProfile.findOneAndUpdate(
      { student: demoUser._id },
      {
        targetCareer: fullStack._id,
        targetCareerTitle: fullStack.title,
        targetCareerSlug: fullStack.slug,
        learningPace: 'Balanced (8-12 hrs/wk)',
        preferredStudyHoursPerWeek: 12,
        bio: 'Final-year MCA student specializing in MERN stack development and cloud architectures.',
        githubUrl: 'https://github.com/harsh-shukla',
        linkedinUrl: 'https://linkedin.com/in/harsh-shukla',
        onboardingCompleted: true,
      },
      { upsert: true }
    );

    // Populate SkillProfile with realistic assessed scores
    await SkillProfile.findOneAndUpdate(
      { student: demoUser._id },
      {
        student: demoUser._id,
        skills: [
          {
            skillName: 'JavaScript',
            proficiencyLevel: 'Advanced',
            scorePercentage: 75,
            assessmentCount: 2,
            lastAssessedAt: new Date(Date.now() - 3600000 * 24),
            strongTopics: ['Scope & Closures', 'ES6 Array Methods'],
            weakTopics: ['Asynchronous Event Loop'],
          },
          {
            skillName: 'React',
            proficiencyLevel: 'Intermediate',
            scorePercentage: 65,
            assessmentCount: 1,
            lastAssessedAt: new Date(Date.now() - 3600000 * 48),
            strongTopics: ['Hooks & State'],
            weakTopics: ['Memoization & Performance'],
          },
          {
            skillName: 'HTML',
            proficiencyLevel: 'Expert',
            scorePercentage: 90,
            assessmentCount: 1,
            lastAssessedAt: new Date(Date.now() - 3600000 * 72),
            strongTopics: ['Semantic HTML', 'SEO & Meta Tags', 'Forms & Accessibility'],
            weakTopics: [],
          },
          {
            skillName: 'CSS',
            proficiencyLevel: 'Intermediate',
            scorePercentage: 65,
            assessmentCount: 1,
            lastAssessedAt: new Date(Date.now() - 3600000 * 96),
            strongTopics: ['Flexbox Layout'],
            weakTopics: ['CSS Specificity'],
          },
        ],
      },
      { upsert: true }
    );

    // Create sample Assessment Attempts
    const attemptsCount = await AssessmentAttempt.countDocuments({ student: demoUser._id });
    if (attemptsCount === 0) {
      await AssessmentAttempt.create([
        {
          student: demoUser._id,
          skill: 'JavaScript',
          totalQuestions: 4,
          correctCount: 3,
          scorePercentage: 75,
          proficiencyLevel: 'Advanced',
          timeSpentSeconds: 165,
          strongTopics: ['Scope & Closures', 'ES6 Array Methods'],
          weakTopics: ['Prototypes & Objects'],
          feedback: 'Strong performance on functional programming and array methods.',
        },
        {
          student: demoUser._id,
          skill: 'React',
          totalQuestions: 3,
          correctCount: 2,
          scorePercentage: 67,
          proficiencyLevel: 'Intermediate',
          timeSpentSeconds: 140,
          strongTopics: ['Hooks & State', 'useEffect Hook'],
          weakTopics: ['Memoization & Performance'],
          feedback: 'Solid component design; practice useMemo and useCallback optimization.',
        },
        {
          student: demoUser._id,
          skill: 'HTML',
          totalQuestions: 4,
          correctCount: 4,
          scorePercentage: 100,
          proficiencyLevel: 'Expert',
          timeSpentSeconds: 95,
          strongTopics: ['Semantic HTML', 'Forms & Accessibility', 'SEO & Meta Tags'],
          weakTopics: [],
          feedback: 'Mastery demonstrated across modern HTML5 specifications.',
        },
      ]);
    }

    // Run Gap Analysis and generate Roadmap
    await calculateSkillGapAnalysis(demoUser._id, fullStack._id);
    const roadmap = await generatePersonalizedRoadmap(demoUser._id, fullStack._id);

    // Mark the first 2 tasks completed to show active progress
    if (roadmap && roadmap.phases && roadmap.phases.length > 0) {
      if (roadmap.phases[0].tasks.length > 0) {
        roadmap.phases[0].tasks[0].isCompleted = true;
        roadmap.phases[0].tasks[0].completedAt = new Date();
      }
      if (roadmap.phases[0].tasks.length > 1) {
        roadmap.phases[0].tasks[1].isCompleted = true;
        roadmap.phases[0].tasks[1].completedAt = new Date();
      }
      roadmap.recalculateProgress();
      await roadmap.save();
      // Recalculate gap and readiness score
      await calculateSkillGapAnalysis(demoUser._id, fullStack._id);
    }

    // Add sample chat conversation
    const chatCount = await ChatConversation.countDocuments({ student: demoUser._id });
    if (chatCount === 0) {
      const conv = await ChatConversation.create({
        student: demoUser._id,
        title: 'Full Stack Career Guidance & Skill Deficit Analysis',
      });

      await ChatMessage.create([
        {
          conversation: conv._id,
          student: demoUser._id,
          role: 'user',
          content: 'What are my top skill gaps for Full Stack Developer?',
        },
        {
          conversation: conv._id,
          student: demoUser._id,
          role: 'assistant',
          content: `### Skill Gap Review for Full Stack Developer\n\nLooking at your verified profile:\n- **Strong Skills:** HTML (90%), JavaScript (75%)\n- **Partial Skills:** React (65%), CSS (65%)\n- **Unassessed Mandatory Skills:** SQL, Database Management, Data Structures, Problem Solving\n\n**Strategic Recommendation:**\nPrioritize taking the **SQL** and **Database Management** assessments next. These carry 4x weights in Full Stack engineering evaluations and will significantly boost your Career Readiness Index!`,
        },
      ]);
    }

    console.log('✅ Demo student account seeded and initialized successfully.');
  } catch (err) {
    console.error('Error seeding demo student:', err);
  }
};

module.exports = { seedDemoStudent };

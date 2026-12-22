const express = require('express');
const multer = require('multer');
const router = express.Router();
const {
  getStudentSkillProfile,
  getStudentGapAnalysis,
  getPredictiveInsights,
  analyzeStudentResume,
  getLatestResumeAnalysis,
  recommendGoalsFromResume,
  applyGoalAndAnalyze,
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max resume file
});

router.use(protect);
router.get('/profile', getStudentSkillProfile);
router.get('/gap-analysis', getStudentGapAnalysis);
router.get('/predictive-insights', getPredictiveInsights);
router.post('/recommend-from-resume', upload.single('resumeFile'), recommendGoalsFromResume);
router.post('/analyze-resume', upload.single('resumeFile'), analyzeStudentResume);
router.post('/apply-goal-and-analyze', applyGoalAndAnalyze);
router.get('/resume-analysis', getLatestResumeAnalysis);

module.exports = router;

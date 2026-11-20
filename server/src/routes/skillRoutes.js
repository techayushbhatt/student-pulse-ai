const express = require('express');
const router = express.Router();
const {
  getStudentSkillProfile,
  getStudentGapAnalysis,
  getPredictiveInsights,
  analyzeStudentResume,
  getLatestResumeAnalysis,
} = require('../controllers/skillController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/profile', getStudentSkillProfile);
router.get('/gap-analysis', getStudentGapAnalysis);
router.get('/predictive-insights', getPredictiveInsights);
router.post('/analyze-resume', analyzeStudentResume);
router.get('/resume-analysis', getLatestResumeAnalysis);

module.exports = router;

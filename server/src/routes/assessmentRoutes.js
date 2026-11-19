const express = require('express');
const router = express.Router();
const {
  getAssessmentSkills,
  getAssessmentQuestions,
  submitAssessment,
  getAssessmentHistory,
  getAssessmentAttemptDetail,
} = require('../controllers/assessmentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getAssessmentSkills);
router.get('/results', getAssessmentHistory);
router.get('/results/:attemptId', getAssessmentAttemptDetail);
router.get('/:skill', getAssessmentQuestions);
router.post('/submit', submitAssessment);

module.exports = router;

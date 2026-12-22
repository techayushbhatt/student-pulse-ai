const express = require('express');
const router = express.Router();
const {
  startMockInterview,
  submitMockInterview,
  getInterviewHistory,
  getInterviewDetail,
} = require('../controllers/interviewController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/start', startMockInterview);
router.get('/history', getInterviewHistory);
router.post('/:id/submit', submitMockInterview);
router.get('/:id', getInterviewDetail);

module.exports = router;

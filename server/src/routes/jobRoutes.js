const express = require('express');
const router = express.Router();
const { getJobFeed, toggleBookmarkJob, markAppliedJob } = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getJobFeed);
router.post('/:id/bookmark', toggleBookmarkJob);
router.post('/:id/apply', markAppliedJob);

module.exports = router;

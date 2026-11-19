const express = require('express');
const router = express.Router();
const {
  generateRoadmap,
  getActiveRoadmap,
  getRoadmapById,
  toggleRoadmapTask,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/generate', generateRoadmap);
router.get('/', getActiveRoadmap);
router.get('/:id', getRoadmapById);
router.patch('/tasks/:taskId', toggleRoadmapTask);

module.exports = router;

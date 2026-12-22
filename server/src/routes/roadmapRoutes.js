const express = require('express');
const router = express.Router();
const {
  generateRoadmap,
  getActiveRoadmap,
  getRoadmapById,
  toggleRoadmapTask,
  getResourcesCatalog,
  searchStudyResources,
} = require('../controllers/roadmapController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/generate', generateRoadmap);
router.get('/resources/search', searchStudyResources);
router.get('/resources', getResourcesCatalog);
router.get('/', getActiveRoadmap);
router.patch('/tasks/:taskId', toggleRoadmapTask);
router.get('/:id', getRoadmapById);

module.exports = router;

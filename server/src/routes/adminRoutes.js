const express = require('express');
const router = express.Router();
const {
  getAdminOverview,
  getAllStudents,
  getAdminQuestions,
  createAdminQuestion,
  deleteAdminQuestion,
  createAdminJob,
  deleteAdminJob,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/overview', getAdminOverview);
router.get('/students', getAllStudents);
router.get('/questions', getAdminQuestions);
router.post('/questions', createAdminQuestion);
router.delete('/questions/:id', deleteAdminQuestion);
router.post('/jobs', createAdminJob);
router.delete('/jobs/:id', deleteAdminJob);

module.exports = router;

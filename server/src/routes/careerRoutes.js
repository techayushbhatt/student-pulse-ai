const express = require('express');
const router = express.Router();
const { getAllCareers, getCareerById, selectCareerGoal } = require('../controllers/careerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllCareers);
router.get('/:id', getCareerById);
router.post('/select', protect, selectCareerGoal);

module.exports = router;

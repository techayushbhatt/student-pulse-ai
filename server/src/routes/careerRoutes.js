const express = require('express');
const router = express.Router();
const { getAllCareers, getCareerById, selectCareerGoal, createCustomCareerGoal } = require('../controllers/careerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllCareers);
router.post('/custom', protect, createCustomCareerGoal);
router.post('/select', protect, selectCareerGoal);
router.get('/:id', getCareerById);

module.exports = router;

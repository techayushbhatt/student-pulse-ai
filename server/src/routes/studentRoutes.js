const express = require('express');
const router = express.Router();
const { getStudentProfile, updateStudentProfile } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/profile', getStudentProfile);
router.put('/profile', updateStudentProfile);

module.exports = router;

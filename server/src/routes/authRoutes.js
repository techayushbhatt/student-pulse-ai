const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  registerStudent,
  loginStudent,
  verifyLoginOtp,
  resendLoginOtp,
  forgotPassword,
  resetPassword,
  getMe,
  changePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const authOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 35,
  message: {
    success: false,
    message: 'Too many authentication/OTP requests from this IP. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authOtpLimiter, registerStudent);
router.post('/login', authOtpLimiter, loginStudent);
router.post('/verify-otp', authOtpLimiter, verifyLoginOtp);
router.post('/resend-otp', authOtpLimiter, resendLoginOtp);
router.post('/forgot-password', authOtpLimiter, forgotPassword);
router.post('/reset-password', authOtpLimiter, resetPassword);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

module.exports = router;

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const OtpVerification = require('../models/OtpVerification');
const { generateOtpCode, hashOtpCode, dispatchOtp } = require('../services/otpService');

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'studentpulse_ai_jwt_super_secret_key_2026_mca_project',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  college: user.college,
  degree: user.degree,
  graduationYear: user.graduationYear,
  role: user.role,
  isVerified: user.isVerified !== false,
});

const findUserByEmail = async (email) => {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) return null;
  return User.findOne({ email: cleanEmail }).select('+password');
};

const createAndDispatchOtpSession = async ({ user, purpose = 'login' }) => {
  const destination = user.email;
  const otpCode = generateOtpCode();
  const otpHash = hashOtpCode(otpCode);

  await OtpVerification.deleteMany({ user: user._id });

  const otpDoc = await OtpVerification.create({
    user: user._id,
    channel: 'email',
    purpose,
    destination,
    otpHash,
    attempts: 0,
    verified: false,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
  });

  const dispatchResult = await dispatchOtp({
    destination,
    otp: otpCode,
    userName: user.name,
    purpose,
  });

  return {
    message: dispatchResult.notice,
    data: {
      otpSessionId: otpDoc._id,
      purpose,
      channel: 'email',
      maskedDestination: dispatchResult.maskedDestination,
      deliveryMode: dispatchResult.deliveryMode,
      expiresInSeconds: 300,
      devOtpPreview: dispatchResult.devOtpPreview,
    },
  };
};

// @desc    Step 1 Register: Create pending unverified student & dispatch 6-digit Email OTP
// @route   POST /api/auth/register
// @access  Public
const registerStudent = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      college,
      degree,
      graduationYear,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, email, and password.',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    let user;
    if (existingUser) {
      if (existingUser.isVerified !== false) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists. Please log in.',
        });
      }
      // Refresh unverified pending registration
      existingUser.name = name;
      existingUser.password = password;
      existingUser.college = college || '';
      existingUser.degree = degree || 'MCA';
      existingUser.graduationYear = graduationYear || 2026;
      user = await existingUser.save();
    } else {
      user = await User.create({
        name,
        email: normalizedEmail,
        password,
        college: college || '',
        degree: degree || 'MCA',
        graduationYear: graduationYear || 2026,
        isVerified: false,
      });

      await StudentProfile.create({
        student: user._id,
        targetCareerTitle: 'Not Selected',
        onboardingCompleted: false,
      });
    }

    const otpResult = await createAndDispatchOtpSession({
      user,
      purpose: 'register',
    });

    res.status(201).json({
      success: true,
      requiresOtp: true,
      message: otpResult.message,
      data: otpResult.data,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Step 1 Login: Verify Email + Password and dispatch 6-digit Email OTP
// @route   POST /api/auth/login
// @access  Public
const loginStudent = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your email address and password.',
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please check your email and password.',
      });
    }

    const purpose = user.isVerified === false ? 'register' : 'login';
    const otpResult = await createAndDispatchOtpSession({
      user,
      purpose,
    });

    res.status(200).json({
      success: true,
      requiresOtp: true,
      message: otpResult.message,
      data: otpResult.data,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

const validateOtpRecord = async (otpSessionId, otp) => {
  if (!otpSessionId || !otp) {
    const err = new Error('Please provide both otpSessionId and the 6-digit OTP code.');
    err.statusCode = 400;
    throw err;
  }

  const otpDoc = await OtpVerification.findById(otpSessionId);
  if (!otpDoc) {
    const err = new Error('OTP session expired or not found. Please start again.');
    err.statusCode = 400;
    throw err;
  }

  if (otpDoc.expiresAt.getTime() < Date.now()) {
    await OtpVerification.deleteOne({ _id: otpDoc._id });
    const err = new Error('This OTP has expired (5 minute limit). Please resend a new OTP.');
    err.statusCode = 400;
    throw err;
  }

  if (otpDoc.attempts >= 5) {
    await OtpVerification.deleteOne({ _id: otpDoc._id });
    const err = new Error('Maximum OTP attempts exceeded. Please restart verification.');
    err.statusCode = 429;
    throw err;
  }

  const incomingHash = hashOtpCode(String(otp).trim());
  if (incomingHash !== otpDoc.otpHash) {
    otpDoc.attempts += 1;
    await otpDoc.save();
    const remaining = Math.max(0, 5 - otpDoc.attempts);
    const err = new Error(`Invalid OTP code. ${remaining} attempt(s) remaining.`);
    err.statusCode = 401;
    throw err;
  }

  return otpDoc;
};

// @desc    Step 2 Login / Register: Verify 6-digit OTP and issue JWT Token
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyLoginOtp = async (req, res, next) => {
  try {
    const { otpSessionId, otp } = req.body;
    const otpDoc = await validateOtpRecord(otpSessionId, otp);

    const user = await User.findById(otpDoc.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    if (user.isVerified === false) {
      user.isVerified = true;
      await user.save();
    }

    await OtpVerification.deleteOne({ _id: otpDoc._id });
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'OTP verified & authentication successful.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Resend Email OTP
// @route   POST /api/auth/resend-otp
// @access  Public
const resendLoginOtp = async (req, res, next) => {
  try {
    const { otpSessionId } = req.body;
    if (!otpSessionId) {
      return res.status(400).json({ success: false, message: 'otpSessionId is required.' });
    }

    const otpDoc = await OtpVerification.findById(otpSessionId);
    if (!otpDoc) {
      return res.status(400).json({
        success: false,
        message: 'OTP session expired. Please restart the verification step.',
      });
    }

    const user = await User.findById(otpDoc.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const otpResult = await createAndDispatchOtpSession({
      user,
      purpose: otpDoc.purpose || 'login',
    });

    res.status(200).json({
      success: true,
      message: otpResult.message,
      data: otpResult.data,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Forgot Password Step 1: Send Reset OTP to Registered Email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered email address.',
      });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No student account found with that email address.',
      });
    }

    const otpResult = await createAndDispatchOtpSession({
      user,
      purpose: 'reset',
    });

    res.status(200).json({
      success: true,
      message: otpResult.message,
      data: otpResult.data,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Forgot Password Step 2: Verify Reset OTP and set new password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { otpSessionId, otp, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const otpDoc = await validateOtpRecord(otpSessionId, otp);
    if (otpDoc.purpose !== 'reset') {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP session purpose for password reset.',
      });
    }

    const user = await User.findById(otpDoc.user).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.password = newPassword;
    user.isVerified = true;
    await user.save();
    await OtpVerification.deleteOne({ _id: otpDoc._id });

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now sign in with your new password.',
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    next(error);
  }
};

// @desc    Get currently logged in student profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const profile = await StudentProfile.findOne({ student: req.user._id });

    res.status(200).json({
      success: true,
      user: formatUserResponse(user),
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change logged in student's password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Provide your current password and a new password (minimum 6 characters).',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  loginStudent,
  verifyLoginOtp,
  resendLoginOtp,
  forgotPassword,
  resetPassword,
  getMe,
  changePassword,
};

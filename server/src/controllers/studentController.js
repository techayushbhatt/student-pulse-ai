const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');

// @desc    Get student profile details
// @route   GET /api/students/profile
// @access  Private
const getStudentProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let profile = await StudentProfile.findOne({ student: req.user._id }).populate('targetCareer');

    if (!profile) {
      profile = await StudentProfile.create({
        student: req.user._id,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile details
// @route   PUT /api/students/profile
// @access  Private
const updateStudentProfile = async (req, res, next) => {
  try {
    const { name, college, degree, graduationYear, bio, githubUrl, linkedinUrl, learningPace } = req.body;

    // Update User model fields
    const userUpdates = {};
    if (name) userUpdates.name = name;
    if (college !== undefined) userUpdates.college = college;
    if (degree !== undefined) userUpdates.degree = degree;
    if (graduationYear !== undefined) userUpdates.graduationYear = graduationYear;

    const updatedUser = await User.findByIdAndUpdate(req.user._id, userUpdates, {
      new: true,
      runValidators: true,
    });

    // Update StudentProfile fields
    const profileUpdates = {};
    if (bio !== undefined) profileUpdates.bio = bio;
    if (githubUrl !== undefined) profileUpdates.githubUrl = githubUrl;
    if (linkedinUrl !== undefined) profileUpdates.linkedinUrl = linkedinUrl;
    if (learningPace) {
      profileUpdates.learningPace = learningPace;
      if (learningPace.includes('Accelerated')) profileUpdates.preferredStudyHoursPerWeek = 16;
      else if (learningPace.includes('Casual')) profileUpdates.preferredStudyHoursPerWeek = 5;
      else profileUpdates.preferredStudyHoursPerWeek = 10;
    }

    const updatedProfile = await StudentProfile.findOneAndUpdate(
      { student: req.user._id },
      profileUpdates,
      { new: true, upsert: true }
    ).populate('targetCareer');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: updatedUser,
        profile: updatedProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStudentProfile, updateStudentProfile };

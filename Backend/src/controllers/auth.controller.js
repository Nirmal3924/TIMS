const bcrypt = require('bcryptjs');
const authService = require('../services/auth.service');
const userRepository = require('../repositories/user.repository');

// Register a new user
exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body);
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      ...result,
      token: result.tokens?.accessToken,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Registration failed',
      type: 'REGISTER_ERROR',
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      ...result,
      token: result.tokens?.accessToken,
    });
  } catch (error) {
    const isAuthError = ['Invalid credentials', 'Account is disabled', 'Your account is awaiting admin approval.'].some(msg => error.message?.includes(msg)) || error.message?.includes('rejected');
    
    res.status(isAuthError ? 401 : 500).json({
      success: false,
      message: error.message || 'Login failed',
      type: isAuthError ? 'LOGIN_ERROR' : 'INTERNAL_SERVER_ERROR',
    });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await userRepository.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        type: 'USER_NOT_FOUND',
      });
    }

    let avatar = user.avatar;
    if (user.role === 'STUDENT') {
      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();
      const student = await prisma.student.findUnique({
        where: { userId: user.id }
      });
      if (student) {
        avatar = student.photo;
      }
    } else if (user.role === 'TRAINER') {
      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();
      const trainer = await prisma.trainer.findUnique({
        where: { userId: user.id }
      });
      if (trainer) {
        avatar = trainer.photo;
      }
    }

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        avatar: avatar || "",
        isActive: user.isActive,
        studentId: user.student?.studentId || null,
        studentProfileId: user.student?.id || null,
        trainerId: user.trainer?.trainerId || null,
        trainerProfileId: user.trainer?.id || null,
        hrId: user.hrProfile?.hrId || null,
        hrProfileId: user.hrProfile?.id || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to get user',
      type: 'GET_USER_ERROR',
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const user = await userRepository.update(req.user.id, req.body);
    // Fetch user with relations again to return fresh profile ids
    const freshUser = await userRepository.findById(user.id);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: freshUser.id,
        email: freshUser.email,
        name: freshUser.name,
        phone: freshUser.phone,
        role: freshUser.role,
        avatar: freshUser.avatar,
        isActive: freshUser.isActive,
        studentId: freshUser.student?.studentId || null,
        studentProfileId: freshUser.student?.id || null,
        trainerId: freshUser.trainer?.trainerId || null,
        trainerProfileId: freshUser.trainer?.id || null,
        hrId: freshUser.hrProfile?.hrId || null,
        hrProfileId: freshUser.hrProfile?.id || null,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Profile update failed',
      type: 'UPDATE_PROFILE_ERROR',
    });
  }
};

// Logout (client-side, just return success)
exports.logout = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

// Placeholder for other methods
exports.forgotPassword = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Forgot password not implemented yet',
    type: 'NOT_IMPLEMENTED',
  });
};

exports.resetPassword = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Reset password not implemented yet',
    type: 'NOT_IMPLEMENTED',
  });
};

exports.refreshToken = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Refresh token not implemented yet',
    type: 'NOT_IMPLEMENTED',
  });
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    // Fetch user with password field
    const user = await userRepository.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        type: 'USER_NOT_FOUND',
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password',
        type: 'INCORRECT_PASSWORD',
      });
    }

    // Hash and save new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    await userRepository.update(req.user.id, { password: hashedPassword });

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Password update failed',
      type: 'CHANGE_PASSWORD_ERROR',
    });
  }
};

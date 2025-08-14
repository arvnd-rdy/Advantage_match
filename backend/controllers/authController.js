// backend/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, TokenBlacklist, PasswordReset } = require('../models');
const JWT_CONFIG = require('../config/jwt');

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-key-12345';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'refresh-secret-key-12345';

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, role, organizationName } = req.body;

    console.log('Registration request received:', { firstName, lastName, email, role, organizationName });

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: firstName, lastName, email, password, role'
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');

    // Create user
    const user = await User.create({
      first_name: firstName,
      last_name: lastName,
      email,
      password: hashedPassword,
      user_type: role || 'consultant',
      email_verified: false,
      status: 'active'
    });

    console.log('User created successfully:', user.id);

    // Generate tokens for immediate login after registration
    const sessionId = crypto.randomUUID();
    const deviceId = crypto.randomUUID();
    
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.user_type,
      sessionId,
      deviceId
    };
    
    const accessToken = jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { 
        expiresIn: JWT_CONFIG.accessTokenExpiry,  // Now uses 24h from config
        issuer: JWT_CONFIG.issuer,
        audience: 'api'
      }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, sessionId, deviceId },
      REFRESH_SECRET,
      { 
        expiresIn: JWT_CONFIG.refreshTokenExpiry,  // Now uses 30d from config
        issuer: JWT_CONFIG.issuer,
        audience: 'refresh'
      }
    );

    console.log('🎫 Access token generated:', accessToken.substring(0, 50) + '...');
    console.log('🔄 Refresh token generated:', refreshToken.substring(0, 50) + '...');
    console.log('Tokens generated for user:', user.id);

    // If organization registration, we'll handle organizationName during onboarding
    // For now, just log it
    if (role === 'organization' && organizationName) {
      console.log('Organization name to be used during onboarding:', organizationName);
    }

    // Update last login
    await user.update({ last_login: new Date() });

    const responseData = {
      success: true,
      message: 'User registered successfully. Please verify your email to continue.',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.user_type,
          emailVerified: user.email_verified,
          onboardingCompleted: false,
          isVerified: user.email_verified,
          isActive: user.status === 'active',
          onboardingStep: 1,
          createdAt: user.created_at
        },
        tokens: {
          accessToken,
          refreshToken
        },
        // For backward compatibility with frontend
        token: accessToken
      }
    };

    console.log('Registration successful, sending response for user:', user.id);
    res.status(201).json(responseData);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if account is active
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is suspended'
      });
    }

    // Generate tokens
    const sessionId = crypto.randomUUID();
    const deviceId = crypto.randomUUID();
    
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.user_type,
      sessionId,
      deviceId
    };
    
    const accessToken = jwt.sign(
      tokenPayload,
      JWT_SECRET,
      { 
        expiresIn: JWT_CONFIG.accessTokenExpiry,  // Now uses 24h from config
        issuer: JWT_CONFIG.issuer,
        audience: 'api'
      }
    );

    const refreshToken = jwt.sign(
      { userId: user.id, sessionId, deviceId },
      REFRESH_SECRET,
      { 
        expiresIn: JWT_CONFIG.refreshTokenExpiry,  // Now uses 30d from config
        issuer: JWT_CONFIG.issuer,
        audience: 'refresh'
      }
    );

    // Update last login
    await user.update({ last_login: new Date() });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          role: user.user_type,
          emailVerified: user.email_verified,
          onboardingCompleted: user.onboarding_completed,
          onboardingStep: user.onboarding_step || 1
        },
        tokens: {
          accessToken,
          refreshToken
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

exports.logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (token) {
      // Add token to blacklist
      await TokenBlacklist.create({
        token,
        expires_at: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      });
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed',
      error: error.message
    });
  }
};

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get profile data to include avatar
    let avatarUrl = null;
    if (user.user_type === 'consultant') {
      const { ConsultantProfile } = require('../models');
      const profile = await ConsultantProfile.findOne({ where: { user_id: user.id } });
      if (profile && profile.avatar) {
        avatarUrl = profile.avatar;
      }
    } else if (user.user_type === 'organization') {
      const { OrganizationProfile } = require('../models');
      const profile = await OrganizationProfile.findOne({ where: { user_id: user.id } });
      if (profile && profile.logo_url) {
        avatarUrl = profile.logo_url;
      }
    }

    // Format user data to match frontend expectations
    const userData = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.user_type,
      avatar: avatarUrl,
      isVerified: user.email_verified,
      isActive: user.status === 'active',
      onboardingCompleted: user.onboarding_completed,
      onboardingStep: user.onboarding_step || 1,
      createdAt: user.created_at,
      lastLogin: user.last_login
    };

    res.json({
      success: true,
      data: { user: userData }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user data',
      error: error.message
    });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      });
    }

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.user_type },
      JWT_SECRET,
      { 
        expiresIn: JWT_CONFIG.accessTokenExpiry,  // Now uses 24h from config
        issuer: JWT_CONFIG.issuer,
        audience: 'api'
      }
    );

    res.json({
      success: true,
      data: { accessToken }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token',
      error: error.message
    });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    const user = await User.findOne({
      where: { email_verification_token: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token'
      });
    }

    await user.update({
      email_verified: true,
      email_verification_token: null,
      email_verified_at: new Date()
    });

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Email verification failed',
      error: error.message
    });
  }
};

exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.email_verified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    await user.update({ email_verification_token: verificationToken });

    res.json({
      success: true,
      message: 'Verification email sent'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resend verification',
      error: error.message
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists
      return res.json({
        success: true,
        message: 'If a user with that email exists, a password reset link has been sent.'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await PasswordReset.create({
      user_id: user.id,
      token: resetToken,
      expires_at: resetExpires
    });

    res.json({
      success: true,
      message: 'If a user with that email exists, a password reset link has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset request failed',
      error: error.message
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const resetRequest = await PasswordReset.findOne({
      where: {
        token,
        expires_at: { [require('sequelize').Op.gt]: new Date() },
        used: false
      }
    });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.update(
      { password_hash: hashedPassword },
      { where: { id: resetRequest.user_id } }
    );

    await resetRequest.update({ used: true });

    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password reset failed',
      error: error.message
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    
    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await user.update({ password_hash: hashedPassword });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Password change failed',
      error: error.message
    });
  }
};

exports.updateOnboardingStatus = async (req, res) => {
  try {
    const { completed, step } = req.body;
    const userId = req.user.id;

    const updateData = { onboarding_completed: completed };
    if (step !== undefined) {
      updateData.onboarding_step = step;
    }

    await User.update(
      updateData,
      { where: { id: userId } }
    );

    res.json({
      success: true,
      message: 'Onboarding status updated'
    });
  } catch (error) {
    console.error('Update onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update onboarding status',
      error: error.message
    });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    await User.update(
      { 
        status: 'deleted',
        deleted_at: new Date()
      },
      { where: { id: userId } }
    );

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Account deletion failed',
      error: error.message
    });
  }
};
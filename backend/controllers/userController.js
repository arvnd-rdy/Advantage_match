const { User, ConsultantProfile, OrganizationProfile, Portfolio } = require('../models');
const { Op } = require('sequelize');

// Get all users (admin functionality)
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    if (role && ['consultant', 'organization'].includes(role)) {
      whereClause.role = role;
    }
    
    if (status && ['active', 'inactive'].includes(status)) {
      whereClause.is_active = status === 'active';
    }
    
    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: ['id', 'email', 'role', 'first_name', 'last_name', 'is_active', 'created_at'],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        users: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: ['id', 'email', 'role', 'first_name', 'last_name', 'phone_number', 'profile_image', 'is_active', 'onboarding_completed', 'onboarding_step', 'created_at']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get profile data
    let profile = null;
    if (user.role === 'consultant') {
      profile = await ConsultantProfile.findOne({
        where: { user_id: id }
      });
    } else {
      profile = await OrganizationProfile.findOne({
        where: { user_id: id }
      });
    }

    res.json({
      success: true,
      data: {
        user,
        profile
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phoneNumber, profileImage, isActive } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if current user can update this user
    const currentUserId = req.user.id;
    if (currentUserId !== parseInt(id) && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this user'
      });
    }

    const updateData = {};
    if (firstName !== undefined) updateData.first_name = firstName;
    if (lastName !== undefined) updateData.last_name = lastName;
    if (phoneNumber !== undefined) updateData.phone_number = phoneNumber;
    if (profileImage !== undefined) updateData.profile_image = profileImage;
    
    // Only admins can change active status
    if (isActive !== undefined && req.user.role === 'admin') {
      updateData.is_active = isActive;
    }

    await user.update(updateData);

    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.first_name,
          lastName: user.last_name,
          phoneNumber: user.phone_number,
          profileImage: user.profile_image,
          isActive: user.is_active
        }
      }
    });

  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};

// Delete user (soft delete by deactivating)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only admins can delete users
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete users'
      });
    }

    // Soft delete by deactivating
    await user.update({ is_active: false });

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// Search users (for finding consultants/organizations)
exports.searchUsers = async (req, res) => {
  try {
    const { query, role, limit = 10 } = req.query;

    if (!query || query.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const whereClause = {
      is_active: true,
      [Op.or]: [
        { first_name: { [Op.like]: `%${query}%` } },
        { last_name: { [Op.like]: `%${query}%` } },
        { email: { [Op.like]: `%${query}%` } }
      ]
    };

    if (role && ['consultant', 'organization'].includes(role)) {
      whereClause.role = role;
    }

    const users = await User.findAll({
      where: whereClause,
      limit: parseInt(limit),
      attributes: ['id', 'email', 'role', 'first_name', 'last_name', 'profile_image'],
      order: [['first_name', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        users
      }
    });

  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users',
      error: error.message
    });
  }
};

// Get user statistics
exports.getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { is_active: true } });
    const consultants = await User.count({ where: { role: 'consultant' } });
    const organizations = await User.count({ where: { role: 'organization' } });
    const onboardingCompleted = await User.count({ where: { onboarding_completed: true } });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        consultants,
        organizations,
        onboardingCompleted,
        onboardingPending: totalUsers - onboardingCompleted
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics',
      error: error.message
    });
  }
};

// Activate/Deactivate user
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Only admins can toggle status
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to change user status'
      });
    }

    const newStatus = !user.is_active;
    await user.update({ is_active: newStatus });

    res.json({
      success: true,
      message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`,
      data: {
        userId: user.id,
        isActive: newStatus
      }
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle user status',
      error: error.message
    });
  }
};

// Placeholder functions for missing route handlers
exports.getPublicProfile = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: getPublicProfile' });
};

exports.getCurrentUserProfile = async (req, res) => {
  try {
    console.log('getCurrentUserProfile called');
    console.log('req.user:', req.user);
    
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }
    
    const userId = req.user.id;
    console.log('userId:', userId);

    const user = await User.findByPk(userId, {
      attributes: ['id', 'email', 'user_type', 'first_name', 'last_name', 'phone', 'profile_picture', 'status', 'onboarding_completed', 'onboarding_step', 'created_at']
    });
    
    console.log('Found user:', user ? user.toJSON() : 'null');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get profile data
    let profile = null;
    let portfolio = null;
    
    if (user.user_type === 'consultant') {
      profile = await ConsultantProfile.findOne({
        where: { user_id: userId }
      });
      
      // Also get portfolio if available
      try {
        portfolio = await Portfolio.findAll({
          where: { user_id: userId },
          order: [['created_at', 'DESC']]
        });
      } catch (portfolioError) {
        console.log('Portfolio not available:', portfolioError.message);
        portfolio = [];
      }
    } else {
      profile = await OrganizationProfile.findOne({
        where: { user_id: userId }
      });
    }

    res.json({
      success: true,
      data: {
        user,
        profile,
        portfolio
      }
    });

  } catch (error) {
    console.error('Get current user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile',
      error: error.message
    });
  }
};

exports.updateProfile = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: updateProfile' });
};

exports.updateSettings = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: updateSettings' });
};

exports.updatePreferences = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: updatePreferences' });
};

exports.getUserActivity = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: getUserActivity' });
};

exports.deactivateAccount = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: deactivateAccount' });
};

exports.reactivateAccount = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: reactivateAccount' });
};

exports.updateUserRole = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: updateUserRole' });
};

exports.updateUserStatus = async (req, res) => {
  res.status(501).json({ message: 'Not Implemented: updateUserStatus' });
};
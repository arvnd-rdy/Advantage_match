const { ActivityLog, User } = require('../models');
const { Op } = require('sequelize');

// Create activity log entry
exports.createActivity = async (req, res) => {
  try {
    const {
      userId,
      action,
      entityType,
      entityId,
      details,
      ipAddress,
      userAgent,
      metadata
    } = req.body;

    const actorId = req.user?.id || userId;

    if (!action || !entityType) {
      return res.status(400).json({
        success: false,
        message: 'Action and entity type are required'
      });
    }

    const activity = await ActivityLog.create({
      user_id: actorId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
      ip_address: ipAddress || req.ip,
      user_agent: userAgent || req.get('User-Agent'),
      metadata: JSON.stringify(metadata || {}),
      timestamp: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Activity logged successfully',
      data: { activity }
    });

  } catch (error) {
    console.error('Create activity log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create activity log',
      error: error.message
    });
  }
};

// Get user's activity logs
exports.getUserActivities = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      action, 
      entityType, 
      startDate, 
      endDate,
      page = 1, 
      limit = 20, 
      sortBy = 'timestamp', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { user_id: userId };

    // Apply filters
    if (action) {
      whereClause.action = action;
    }

    if (entityType) {
      whereClause.entity_type = entityType;
    }

    if (startDate && endDate) {
      whereClause.timestamp = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.timestamp = { [Op.gte]: new Date(startDate) };
    } else if (endDate) {
      whereClause.timestamp = { [Op.lte]: new Date(endDate) };
    }

    const { count, rows } = await ActivityLog.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        activities: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user activities',
      error: error.message
    });
  }
};

// Get activity log by ID
exports.getActivity = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const activity = await ActivityLog.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ]
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: 'Activity log not found'
      });
    }

    // Check if user can view this activity (own activity or admin)
    if (activity.user_id !== userId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this activity'
      });
    }

    res.json({
      success: true,
      data: { activity }
    });

  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity',
      error: error.message
    });
  }
};

// Get all activities (admin only)
exports.getAllActivities = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { 
      userId,
      action, 
      entityType, 
      startDate, 
      endDate,
      page = 1, 
      limit = 20, 
      sortBy = 'timestamp', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = {};

    // Apply filters
    if (userId) {
      whereClause.user_id = userId;
    }

    if (action) {
      whereClause.action = action;
    }

    if (entityType) {
      whereClause.entity_type = entityType;
    }

    if (startDate && endDate) {
      whereClause.timestamp = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.timestamp = { [Op.gte]: new Date(startDate) };
    } else if (endDate) {
      whereClause.timestamp = { [Op.lte]: new Date(endDate) };
    }

    const { count, rows } = await ActivityLog.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'role']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        activities: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch all activities',
      error: error.message
    });
  }
};

// Get activity statistics
exports.getActivityStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';
    const { timeframe = '30d' } = req.query;

    // Calculate date range based on timeframe
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    const whereClause = {
      timestamp: {
        [Op.between]: [startDate, endDate]
      }
    };

    // If not admin, only show user's activities
    if (!isAdmin) {
      whereClause.user_id = userId;
    }

    const totalActivities = await ActivityLog.count({ where: whereClause });

    // Get activity counts by action
    const actionStats = await ActivityLog.findAll({
      attributes: [
        'action',
        [ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['action'],
      order: [[ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'DESC']],
      raw: true
    });

    // Get activity counts by entity type
    const entityStats = await ActivityLog.findAll({
      attributes: [
        'entity_type',
        [ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['entity_type'],
      order: [[ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'DESC']],
      raw: true
    });

    // Get daily activity counts for the period
    const dailyStats = await ActivityLog.findAll({
      attributes: [
        [ActivityLog.sequelize.fn('DATE', ActivityLog.sequelize.col('timestamp')), 'date'],
        [ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: [ActivityLog.sequelize.fn('DATE', ActivityLog.sequelize.col('timestamp'))],
      order: [[ActivityLog.sequelize.fn('DATE', ActivityLog.sequelize.col('timestamp')), 'ASC']],
      raw: true
    });

    // Most active users (admin only)
    let userStats = [];
    if (isAdmin) {
      userStats = await ActivityLog.findAll({
        attributes: [
          'user_id',
          [ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'activity_count']
        ],
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['first_name', 'last_name', 'email', 'role']
          }
        ],
        where: whereClause,
        group: ['user_id'],
        order: [[ActivityLog.sequelize.fn('COUNT', ActivityLog.sequelize.col('id')), 'DESC']],
        limit: 10
      });
    }

    res.json({
      success: true,
      data: {
        timeframe,
        period: { startDate, endDate },
        totalActivities,
        actionStats,
        entityStats,
        dailyStats,
        ...(isAdmin && { userStats })
      }
    });

  } catch (error) {
    console.error('Get activity stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity statistics',
      error: error.message
    });
  }
};

// Log specific actions (helper methods)
exports.logLogin = async (userId, ipAddress, userAgent) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action: 'login',
      entity_type: 'user',
      entity_id: userId,
      details: 'User logged in',
      ip_address: ipAddress,
      user_agent: userAgent,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Log login error:', error);
  }
};

exports.logLogout = async (userId, ipAddress, userAgent) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action: 'logout',
      entity_type: 'user',
      entity_id: userId,
      details: 'User logged out',
      ip_address: ipAddress,
      user_agent: userAgent,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Log logout error:', error);
  }
};

exports.logProfileUpdate = async (userId, changes, ipAddress, userAgent) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action: 'profile_update',
      entity_type: 'user',
      entity_id: userId,
      details: 'Profile updated',
      ip_address: ipAddress,
      user_agent: userAgent,
      metadata: JSON.stringify({ changes }),
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Log profile update error:', error);
  }
};

exports.logContractAction = async (userId, action, contractId, details, ipAddress, userAgent) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action: `contract_${action}`,
      entity_type: 'contract',
      entity_id: contractId,
      details: details || `Contract ${action}`,
      ip_address: ipAddress,
      user_agent: userAgent,
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Log contract action error:', error);
  }
};

exports.logPaymentAction = async (userId, action, paymentId, amount, ipAddress, userAgent) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action: `payment_${action}`,
      entity_type: 'payment',
      entity_id: paymentId,
      details: `Payment ${action}`,
      ip_address: ipAddress,
      user_agent: userAgent,
      metadata: JSON.stringify({ amount }),
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Log payment action error:', error);
  }
};

// Clear old activity logs (admin only)
exports.clearOldActivities = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { olderThanDays = 365 } = req.body;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(olderThanDays));

    const deletedCount = await ActivityLog.destroy({
      where: {
        timestamp: {
          [Op.lt]: cutoffDate
        }
      }
    });

    res.json({
      success: true,
      message: `Cleared ${deletedCount} old activity logs`,
      data: { deletedCount, cutoffDate }
    });

  } catch (error) {
    console.error('Clear old activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear old activities',
      error: error.message
    });
  }
};
const { Notification, User } = require('../models');
const { Op } = require('sequelize');

// Create notification
exports.createNotification = async (req, res) => {
  try {
    const {
      userId,
      title,
      message,
      type,
      priority,
      actionUrl,
      actionText,
      relatedEntityType,
      relatedEntityId,
      expiresAt
    } = req.body;

    if (!userId || !title || !message) {
      return res.status(400).json({
        success: false,
        message: 'User ID, title, and message are required'
      });
    }

    // Verify user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notification = await Notification.create({
      user_id: userId,
      title,
      message,
      type: type || 'info',
      priority: priority || 'medium',
      action_url: actionUrl,
      action_text: actionText,
      related_entity_type: relatedEntityType,
      related_entity_id: relatedEntityId,
      expires_at: expiresAt,
      status: 'unread'
    });

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: { notification }
    });

  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: error.message
    });
  }
};

// Get user's notifications
exports.getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      status, 
      type, 
      priority,
      page = 1, 
      limit = 20, 
      sortBy = 'created_at', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { 
      user_id: userId,
      [Op.or]: [
        { expires_at: null },
        { expires_at: { [Op.gt]: new Date() } }
      ]
    };

    // Apply filters
    if (status) {
      whereClause.status = status;
    }

    if (type) {
      whereClause.type = type;
    }

    if (priority) {
      whereClause.priority = priority;
    }

    const { count, rows } = await Notification.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        notifications: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications',
      error: error.message
    });
  }
};

// Get notification by ID
exports.getNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user owns this notification
    if (notification.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to access this notification'
      });
    }

    res.json({
      success: true,
      data: { notification }
    });

  } catch (error) {
    console.error('Get notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notification',
      error: error.message
    });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user owns this notification
    if (notification.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this notification'
      });
    }

    await notification.update({
      status: 'read',
      read_at: new Date()
    });

    res.json({
      success: true,
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: error.message
    });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.update(
      { 
        status: 'read',
        read_at: new Date()
      },
      {
        where: {
          user_id: userId,
          status: 'unread'
        }
      }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });

  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: error.message
    });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user owns this notification
    if (notification.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this notification'
      });
    }

    await notification.destroy();

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });

  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: error.message
    });
  }
};

// Delete all notifications
exports.deleteAllNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const whereClause = { user_id: userId };
    
    if (status) {
      whereClause.status = status;
    }

    await Notification.destroy({ where: whereClause });

    res.json({
      success: true,
      message: 'Notifications deleted successfully'
    });

  } catch (error) {
    console.error('Delete all notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notifications',
      error: error.message
    });
  }
};

// Get unread count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const unreadCount = await Notification.count({
      where: {
        user_id: userId,
        status: 'unread',
        [Op.or]: [
          { expires_at: null },
          { expires_at: { [Op.gt]: new Date() } }
        ]
      }
    });

    res.json({
      success: true,
      data: { unreadCount }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get unread count',
      error: error.message
    });
  }
};

// Get notification statistics
exports.getNotificationStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalNotifications = await Notification.count({
      where: { user_id: userId }
    });

    const unreadNotifications = await Notification.count({
      where: {
        user_id: userId,
        status: 'unread',
        [Op.or]: [
          { expires_at: null },
          { expires_at: { [Op.gt]: new Date() } }
        ]
      }
    });

    const typeStats = await Notification.findAll({
      attributes: [
        'type',
        [Notification.sequelize.fn('COUNT', Notification.sequelize.col('id')), 'count']
      ],
      where: { user_id: userId },
      group: ['type'],
      raw: true
    });

    const priorityStats = await Notification.findAll({
      attributes: [
        'priority',
        [Notification.sequelize.fn('COUNT', Notification.sequelize.col('id')), 'count']
      ],
      where: { user_id: userId },
      group: ['priority'],
      raw: true
    });

    res.json({
      success: true,
      data: {
        totalNotifications,
        unreadNotifications,
        readNotifications: totalNotifications - unreadNotifications,
        typeStats,
        priorityStats
      }
    });

  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notification statistics',
      error: error.message
    });
  }
};

// Send bulk notifications
exports.sendBulkNotifications = async (req, res) => {
  try {
    const {
      userIds,
      userRole,
      title,
      message,
      type,
      priority,
      actionUrl,
      actionText,
      expiresAt
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required'
      });
    }

    let targetUserIds = [];

    if (userIds && userIds.length > 0) {
      targetUserIds = userIds;
    } else if (userRole) {
      // Get users by role
      const users = await User.findAll({
        where: { role: userRole, is_active: true },
        attributes: ['id']
      });
      targetUserIds = users.map(user => user.id);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either userIds or userRole must be provided'
      });
    }

    if (targetUserIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No target users found'
      });
    }

    // Create notifications for all target users
    const notifications = targetUserIds.map(userId => ({
      user_id: userId,
      title,
      message,
      type: type || 'info',
      priority: priority || 'medium',
      action_url: actionUrl,
      action_text: actionText,
      expires_at: expiresAt,
      status: 'unread'
    }));

    await Notification.bulkCreate(notifications);

    res.json({
      success: true,
      message: `Notifications sent to ${targetUserIds.length} users`,
      data: { notificationCount: targetUserIds.length }
    });

  } catch (error) {
    console.error('Send bulk notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send bulk notifications',
      error: error.message
    });
  }
};

// Update notification preferences
exports.updateNotificationPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const { emailNotifications, pushNotifications, smsNotifications, preferences } = req.body;

    // This would typically update a user preferences table
    // For now, we'll store it in the user model or create a preferences model
    
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const notificationPreferences = {
      email: emailNotifications !== undefined ? emailNotifications : true,
      push: pushNotifications !== undefined ? pushNotifications : true,
      sms: smsNotifications !== undefined ? smsNotifications : false,
      ...preferences
    };

    // Update user's notification preferences
    await user.update({
      notification_preferences: JSON.stringify(notificationPreferences)
    });

    res.json({
      success: true,
      message: 'Notification preferences updated successfully',
      data: { preferences: notificationPreferences }
    });

  } catch (error) {
    console.error('Update notification preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification preferences',
      error: error.message
    });
  }
};
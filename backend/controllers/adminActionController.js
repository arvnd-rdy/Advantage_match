const { AdminAction, User, ConsultingRequest, Contract, Payment, Notification } = require('../models');
const { Op } = require('sequelize');

// Middleware to check admin permissions
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  }
  next();
};

// Create admin action log
exports.createAdminAction = async (req, res) => {
  try {
    const {
      action,
      targetUserId,
      targetEntityType,
      targetEntityId,
      reason,
      details,
      severity
    } = req.body;

    const adminId = req.user.id;

    if (!action) {
      return res.status(400).json({
        success: false,
        message: 'Action is required'
      });
    }

    const adminAction = await AdminAction.create({
      admin_user_id: adminId,
      action,
      target_user_id: targetUserId,
      target_entity_type: targetEntityType,
      target_entity_id: targetEntityId,
      reason,
      details: JSON.stringify(details || {}),
      severity: severity || 'medium',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Admin action logged successfully',
      data: { adminAction }
    });

  } catch (error) {
    console.error('Create admin action error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to log admin action',
      error: error.message
    });
  }
};

// Get all admin actions
exports.getAllAdminActions = [requireAdmin, async (req, res) => {
  try {
    const { 
      adminId,
      action, 
      targetUserId,
      severity,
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
    if (adminId) {
      whereClause.admin_user_id = adminId;
    }

    if (action) {
      whereClause.action = action;
    }

    if (targetUserId) {
      whereClause.target_user_id = targetUserId;
    }

    if (severity) {
      whereClause.severity = severity;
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

    const { count, rows } = await AdminAction.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'adminUser',
          attributes: ['id', 'first_name', 'last_name', 'email']
        },
        {
          model: User,
          as: 'targetUser',
          attributes: ['id', 'first_name', 'last_name', 'email', 'role'],
          required: false
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        adminActions: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all admin actions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin actions',
      error: error.message
    });
  }
}];

// Suspend user
exports.suspendUser = [requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason, duration } = req.body;
    const adminId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot suspend admin users'
      });
    }

    // Calculate suspension end date
    let suspensionEndDate = null;
    if (duration) {
      suspensionEndDate = new Date();
      suspensionEndDate.setDate(suspensionEndDate.getDate() + parseInt(duration));
    }

    await user.update({
      is_active: false,
      suspension_reason: reason,
      suspended_at: new Date(),
      suspension_end_date: suspensionEndDate
    });

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: 'suspend_user',
      target_user_id: userId,
      target_entity_type: 'user',
      target_entity_id: userId,
      reason,
      details: JSON.stringify({ duration, suspensionEndDate }),
      severity: 'high',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    // Send notification to user
    await Notification.create({
      user_id: userId,
      title: 'Account Suspended',
      message: `Your account has been suspended. Reason: ${reason}`,
      type: 'warning',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'User suspended successfully'
    });

  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to suspend user',
      error: error.message
    });
  }
}];

// Reactivate user
exports.reactivateUser = [requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;
    const adminId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update({
      is_active: true,
      suspension_reason: null,
      suspended_at: null,
      suspension_end_date: null
    });

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: 'reactivate_user',
      target_user_id: userId,
      target_entity_type: 'user',
      target_entity_id: userId,
      reason,
      severity: 'medium',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    // Send notification to user
    await Notification.create({
      user_id: userId,
      title: 'Account Reactivated',
      message: 'Your account has been reactivated and you can now use the platform.',
      type: 'success',
      priority: 'medium'
    });

    res.json({
      success: true,
      message: 'User reactivated successfully'
    });

  } catch (error) {
    console.error('Reactivate user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reactivate user',
      error: error.message
    });
  }
}];

// Delete user account
exports.deleteUserAccount = [requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason, transferDataTo } = req.body;
    const adminId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    // Check for active contracts or payments
    const activeContracts = await Contract.count({
      where: {
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ],
        status: 'active'
      }
    });

    if (activeContracts > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete user with active contracts'
      });
    }

    // Soft delete user
    await user.update({
      is_active: false,
      deleted_at: new Date(),
      deletion_reason: reason
    });

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: 'delete_user',
      target_user_id: userId,
      target_entity_type: 'user',
      target_entity_id: userId,
      reason,
      details: JSON.stringify({ transferDataTo }),
      severity: 'critical',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'User account deleted successfully'
    });

  } catch (error) {
    console.error('Delete user account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user account',
      error: error.message
    });
  }
}];

// Moderate consulting request
exports.moderateConsultingRequest = [requireAdmin, async (req, res) => {
  try {
    const { requestId } = req.params;
    const { action, reason } = req.body; // action: approve, reject, flag
    const adminId = req.user.id;

    const request = await ConsultingRequest.findByPk(requestId);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Consulting request not found'
      });
    }

    let newStatus;
    let notificationTitle;
    let notificationMessage;

    switch (action) {
      case 'approve':
        newStatus = 'open';
        notificationTitle = 'Request Approved';
        notificationMessage = 'Your consulting request has been approved and is now live.';
        break;
      case 'reject':
        newStatus = 'rejected';
        notificationTitle = 'Request Rejected';
        notificationMessage = `Your consulting request has been rejected. Reason: ${reason}`;
        break;
      case 'flag':
        newStatus = 'flagged';
        notificationTitle = 'Request Flagged';
        notificationMessage = `Your consulting request has been flagged for review. Reason: ${reason}`;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }

    await request.update({ 
      status: newStatus,
      moderation_notes: reason,
      moderated_at: new Date(),
      moderated_by: adminId
    });

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: `moderate_request_${action}`,
      target_user_id: request.organization_id,
      target_entity_type: 'consulting_request',
      target_entity_id: requestId,
      reason,
      severity: action === 'reject' ? 'high' : 'medium',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    // Send notification to request owner
    await Notification.create({
      user_id: request.organization_id,
      title: notificationTitle,
      message: notificationMessage,
      type: action === 'approve' ? 'success' : 'warning',
      priority: 'high',
      related_entity_type: 'consulting_request',
      related_entity_id: requestId
    });

    res.json({
      success: true,
      message: `Request ${action}ed successfully`
    });

  } catch (error) {
    console.error('Moderate consulting request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to moderate consulting request',
      error: error.message
    });
  }
}];

// Resolve payment dispute
exports.resolvePaymentDispute = [requireAdmin, async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { resolution, refundAmount, reason } = req.body;
    const adminId = req.user.id;

    const payment = await Payment.findByPk(paymentId, {
      include: [
        { model: User, as: 'consultant', attributes: ['id', 'first_name', 'last_name'] },
        { model: User, as: 'organization', attributes: ['id', 'first_name', 'last_name'] }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    let updateData = {
      dispute_resolved_at: new Date(),
      dispute_resolved_by: adminId,
      dispute_resolution: resolution,
      dispute_notes: reason
    };

    if (resolution === 'refund' && refundAmount) {
      // Process refund
      updateData.status = 'refunded';
      updateData.refunded_amount = parseFloat(refundAmount);
    } else if (resolution === 'approved') {
      updateData.status = 'completed';
    }

    await payment.update(updateData);

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: 'resolve_payment_dispute',
      target_entity_type: 'payment',
      target_entity_id: paymentId,
      reason,
      details: JSON.stringify({ resolution, refundAmount }),
      severity: 'high',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    // Send notifications to both parties
    const notificationMessage = `Payment dispute has been resolved. Resolution: ${resolution}`;
    
    await Notification.create({
      user_id: payment.consultant_id,
      title: 'Payment Dispute Resolved',
      message: notificationMessage,
      type: 'info',
      priority: 'high'
    });

    await Notification.create({
      user_id: payment.organization_id,
      title: 'Payment Dispute Resolved',
      message: notificationMessage,
      type: 'info',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'Payment dispute resolved successfully'
    });

  } catch (error) {
    console.error('Resolve payment dispute error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve payment dispute',
      error: error.message
    });
  }
}];

// Get platform statistics
exports.getPlatformStats = [requireAdmin, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;

    // Calculate date range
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

    // User statistics
    const totalUsers = await User.count();
    const activeUsers = await User.count({ where: { is_active: true } });
    const consultants = await User.count({ where: { role: 'consultant' } });
    const organizations = await User.count({ where: { role: 'organization' } });

    // New users in timeframe
    const newUsers = await User.count({
      where: {
        created_at: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    // Request statistics
    const totalRequests = await ConsultingRequest.count();
    const openRequests = await ConsultingRequest.count({ where: { status: 'open' } });

    // Contract statistics
    const totalContracts = await Contract.count();
    const activeContracts = await Contract.count({ where: { status: 'active' } });

    // Payment statistics
    const totalPayments = await Payment.count({ where: { status: 'completed' } });
    const totalRevenue = await Payment.sum('amount', { 
      where: { 
        status: 'completed',
        amount: { [Op.gt]: 0 }
      }
    });

    // Revenue in timeframe
    const periodRevenue = await Payment.sum('amount', {
      where: {
        status: 'completed',
        amount: { [Op.gt]: 0 },
        created_at: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    res.json({
      success: true,
      data: {
        timeframe,
        period: { startDate, endDate },
        users: {
          total: totalUsers,
          active: activeUsers,
          consultants,
          organizations,
          newInPeriod: newUsers
        },
        requests: {
          total: totalRequests,
          open: openRequests
        },
        contracts: {
          total: totalContracts,
          active: activeContracts
        },
        payments: {
          total: totalPayments,
          totalRevenue: totalRevenue || 0,
          periodRevenue: periodRevenue || 0
        }
      }
    });

  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch platform statistics',
      error: error.message
    });
  }
}];

// Send system announcement
exports.sendSystemAnnouncement = [requireAdmin, async (req, res) => {
  try {
    const { title, message, targetRole, priority, expiresAt } = req.body;
    const adminId = req.user.id;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required'
      });
    }

    // Get target users
    const whereClause = { is_active: true };
    if (targetRole && ['consultant', 'organization'].includes(targetRole)) {
      whereClause.role = targetRole;
    }

    const targetUsers = await User.findAll({
      where: whereClause,
      attributes: ['id']
    });

    // Create notifications for all target users
    const notifications = targetUsers.map(user => ({
      user_id: user.id,
      title,
      message,
      type: 'announcement',
      priority: priority || 'medium',
      expires_at: expiresAt,
      status: 'unread'
    }));

    await Notification.bulkCreate(notifications);

    // Log admin action
    await AdminAction.create({
      admin_user_id: adminId,
      action: 'send_announcement',
      reason: `Sent to ${targetRole || 'all users'}`,
      details: JSON.stringify({ title, targetRole, userCount: targetUsers.length }),
      severity: 'medium',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: `Announcement sent to ${targetUsers.length} users`,
      data: { userCount: targetUsers.length }
    });

  } catch (error) {
    console.error('Send system announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send announcement',
      error: error.message
    });
  }
}];

// Get admin action statistics
exports.getAdminActionStats = [requireAdmin, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;

    // Calculate date range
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
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    const whereClause = {
      timestamp: {
        [Op.between]: [startDate, endDate]
      }
    };

    const totalActions = await AdminAction.count({ where: whereClause });

    const actionStats = await AdminAction.findAll({
      attributes: [
        'action',
        [AdminAction.sequelize.fn('COUNT', AdminAction.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['action'],
      order: [[AdminAction.sequelize.fn('COUNT', AdminAction.sequelize.col('id')), 'DESC']],
      raw: true
    });

    const severityStats = await AdminAction.findAll({
      attributes: [
        'severity',
        [AdminAction.sequelize.fn('COUNT', AdminAction.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['severity'],
      raw: true
    });

    const adminStats = await AdminAction.findAll({
      attributes: [
        'admin_user_id',
        [AdminAction.sequelize.fn('COUNT', AdminAction.sequelize.col('id')), 'action_count']
      ],
      include: [
        {
          model: User,
          as: 'adminUser',
          attributes: ['first_name', 'last_name', 'email']
        }
      ],
      where: whereClause,
      group: ['admin_user_id'],
      order: [[AdminAction.sequelize.fn('COUNT', AdminAction.sequelize.col('id')), 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      data: {
        timeframe,
        period: { startDate, endDate },
        totalActions,
        actionStats,
        severityStats,
        adminStats
      }
    });

  } catch (error) {
    console.error('Get admin action stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin action statistics',
      error: error.message
    });
  }
}];
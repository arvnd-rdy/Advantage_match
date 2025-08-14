const { Connection, User, OrganizationProfile, ConsultantProfile } = require('../models');
const { Op } = require('sequelize');
const messageController = require('./messageController');
const notificationController = require('./notificationController');

// Send connection request
exports.sendConnectionRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.body;

    console.log('🔍 [CONNECTION] Sending connection request:', { senderId, receiverId });

    // Validate receiver exists
    const receiver = await User.findByPk(receiverId);
    if (!receiver || !receiver.is_active) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if trying to connect to self
    if (senderId === receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send connection request to yourself'
      });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      where: {
        [Op.or]: [
          { sender_id: senderId, receiver_id: receiverId },
          { sender_id: receiverId, receiver_id: senderId }
        ]
      }
    });

    if (existingConnection) {
      if (existingConnection.status === 'pending') {
        return res.status(400).json({
          success: false,
          message: existingConnection.sender_id === senderId 
            ? 'Connection request already sent' 
            : 'Connection request already received from this user'
        });
      } else if (existingConnection.status === 'accepted') {
        return res.status(400).json({
          success: false,
          message: 'Already connected with this user'
        });
      } else if (existingConnection.status === 'rejected') {
        return res.status(400).json({
          success: false,
          message: 'Connection was previously rejected'
        });
      }
    }

    // Create connection request
    const connection = await Connection.create({
      sender_id: senderId,
      receiver_id: receiverId,
      status: 'pending'
    });

    // Create notification for receiver
    await notificationController.createConnectionRequestNotification(senderId, receiverId);

    console.log('✅ [CONNECTION] Connection request created:', connection.id);

    res.status(201).json({
      success: true,
      message: 'Connection request sent successfully',
      data: { connection }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Send connection request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send connection request',
      error: error.message
    });
  }
};

// Accept connection request
exports.acceptConnectionRequest = async (req, res) => {
  try {
    const receiverId = req.user.id;
    const { connectionId } = req.params;

    console.log('🔍 [CONNECTION] Accepting connection request:', { receiverId, connectionId });

    // Find the connection request
    const connection = await Connection.findOne({
      where: {
        id: connectionId,
        receiver_id: receiverId,
        status: 'pending'
      }
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    // Update connection status
    await connection.update({
      status: 'accepted',
      updated_at: new Date()
    });

    // Auto-create conversation for the new connection
    try {
      await messageController.createConversationForConnection(connection.sender_id, connection.receiver_id);
      console.log('✅ [CONNECTION] Conversation created for accepted connection');
    } catch (error) {
      console.error('❌ [CONNECTION] Failed to create conversation:', error);
      // Don't fail the connection acceptance if conversation creation fails
    }

    // Create notification for sender
    await notificationController.createConnectionAcceptedNotification(connection.sender_id, connection.receiver_id);

    console.log('✅ [CONNECTION] Connection request accepted:', connection.id);

    res.json({
      success: true,
      message: 'Connection request accepted successfully',
      data: { connection }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Accept connection request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept connection request',
      error: error.message
    });
  }
};

// Reject connection request
exports.rejectConnectionRequest = async (req, res) => {
  try {
    const receiverId = req.user.id;
    const { connectionId } = req.params;

    console.log('🔍 [CONNECTION] Rejecting connection request:', { receiverId, connectionId });

    // Find the connection request
    const connection = await Connection.findOne({
      where: {
        id: connectionId,
        receiver_id: receiverId,
        status: 'pending'
      }
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }

    // Update connection status
    await connection.update({
      status: 'rejected',
      updated_at: new Date()
    });

    // Create notification for sender
    await notificationController.createConnectionRejectedNotification(connection.sender_id, connection.receiver_id);

    console.log('✅ [CONNECTION] Connection request rejected:', connection.id);

    res.json({
      success: true,
      message: 'Connection request rejected successfully',
      data: { connection }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Reject connection request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject connection request',
      error: error.message
    });
  }
};

// Remove connection
exports.removeConnection = async (req, res) => {
  try {
    const userId = req.user.id;
    const { connectionId } = req.params;

    console.log('🔍 [CONNECTION] Removing connection:', { userId, connectionId });

    // Find the connection
    const connection = await Connection.findOne({
      where: {
        id: connectionId,
        [Op.or]: [
          { sender_id: userId },
          { receiver_id: userId }
        ],
        status: 'accepted'
      }
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection not found'
      });
    }

    // Delete the connection
    await connection.destroy();

    console.log('✅ [CONNECTION] Connection removed:', connectionId);

    res.json({
      success: true,
      message: 'Connection removed successfully'
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Remove connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove connection',
      error: error.message
    });
  }
};

// Get user's connections (accepted)
exports.getConnections = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    console.log('🔍 [CONNECTION] Getting connections for user:', userId);

    const { count, rows } = await Connection.findAndCountAll({
      where: {
        [Op.or]: [
          { sender_id: userId },
          { receiver_id: userId }
        ],
        status: 'accepted'
      },
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'first_name', 'last_name', 'profile_image', 'role'],
          include: [
            {
              model: OrganizationProfile,
              as: 'organizationProfile',
              attributes: ['company_name', 'industry']
            },
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['title', 'expertise_areas']
            }
          ]
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'first_name', 'last_name', 'profile_image', 'role'],
          include: [
            {
              model: OrganizationProfile,
              as: 'organizationProfile',
              attributes: ['company_name', 'industry']
            },
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['title', 'expertise_areas']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['updated_at', 'DESC']]
    });

    // Format the response to show the other user (not the current user)
    const connections = rows.map(connection => {
      const otherUser = connection.sender_id === userId ? connection.receiver : connection.sender;
      return {
        id: connection.id,
        user: otherUser,
        connected_at: connection.updated_at
      };
    });

    console.log('✅ [CONNECTION] Found connections:', connections.length);

    res.json({
      success: true,
      data: {
        connections,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Get connections error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch connections',
      error: error.message
    });
  }
};

// Get pending connection requests (received)
exports.getPendingRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    console.log('🔍 [CONNECTION] Getting pending requests for user:', userId);

    const { count, rows } = await Connection.findAndCountAll({
      where: {
        receiver_id: userId,
        status: 'pending'
      },
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'first_name', 'last_name', 'profile_image', 'role'],
          include: [
            {
              model: OrganizationProfile,
              as: 'organizationProfile',
              attributes: ['company_name', 'industry']
            },
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['title', 'expertise_areas']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    console.log('✅ [CONNECTION] Found pending requests:', rows.length);

    res.json({
      success: true,
      data: {
        pendingRequests: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Get pending requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending requests',
      error: error.message
    });
  }
};

// Get sent connection requests (pending)
exports.getSentRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    console.log('🔍 [CONNECTION] Getting sent requests for user:', userId);

    const { count, rows } = await Connection.findAndCountAll({
      where: {
        sender_id: userId,
        status: 'pending'
      },
      include: [
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'first_name', 'last_name', 'profile_image', 'role'],
          include: [
            {
              model: OrganizationProfile,
              as: 'organizationProfile',
              attributes: ['company_name', 'industry']
            },
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['title', 'expertise_areas']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    console.log('✅ [CONNECTION] Found sent requests:', rows.length);

    res.json({
      success: true,
      data: {
        sentRequests: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Get sent requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sent requests',
      error: error.message
    });
  }
};

// Check connection status with another user
exports.checkConnectionStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { otherUserId } = req.params;

    console.log('🔍 [CONNECTION] Checking connection status:', { userId, otherUserId });

    const connection = await Connection.findOne({
      where: {
        [Op.or]: [
          { sender_id: userId, receiver_id: otherUserId },
          { sender_id: otherUserId, receiver_id: userId }
        ]
      }
    });

    let status = 'not_connected';
    let isSender = false;

    if (connection) {
      status = connection.status;
      isSender = connection.sender_id === userId;
    }

    console.log('✅ [CONNECTION] Connection status:', status);

    res.json({
      success: true,
      data: {
        status,
        isSender,
        connection: connection || null
      }
    });

  } catch (error) {
    console.error('❌ [CONNECTION] Check connection status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check connection status',
      error: error.message
    });
  }
}; 
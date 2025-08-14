const { ConnectionRequest, OrganizationProfile, ConsultantProfile, User } = require('../models');
const { Op } = require('sequelize');

// Send a connection request from organization to consultant
const sendConnectionRequest = async (req, res) => {
  try {
    const { consultant_id, message } = req.body;
    const user_id = req.user.id;

    // Get organization profile
    const organizationProfile = await OrganizationProfile.findOne({
      where: { user_id }
    });

    if (!organizationProfile) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    // Verify consultant exists
    const consultantProfile = await ConsultantProfile.findByPk(consultant_id);
    if (!consultantProfile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found'
      });
    }

    // Check if connection request already exists
    const existingRequest = await ConnectionRequest.findOne({
      where: {
        organization_id: organizationProfile.id,
        consultant_id: consultant_id
      }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already exists',
        status: existingRequest.status
      });
    }

    // Create connection request
    const connectionRequest = await ConnectionRequest.create({
      organization_id: organizationProfile.id,
      consultant_id: consultant_id,
      message: message || 'We would like to connect with you for potential collaboration.',
      status: 'pending'
    });

    // Return the created request with organization details
    const requestWithDetails = await ConnectionRequest.findByPk(connectionRequest.id, {
      include: [
        {
          model: OrganizationProfile,
          as: 'organization',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        },
        {
          model: ConsultantProfile,
          as: 'consultant',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Connection request sent successfully',
      data: requestWithDetails
    });

  } catch (error) {
    console.error('Error sending connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send connection request',
      error: error.message
    });
  }
};

// Get connection requests for a consultant
const getConsultantConnectionRequests = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { status = 'pending' } = req.query;

    // Get consultant profile
    const consultantProfile = await ConsultantProfile.findOne({
      where: { user_id }
    });

    if (!consultantProfile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    // Build where clause
    const whereClause = {
      consultant_id: consultantProfile.id
    };

    if (status && status !== 'all') {
      whereClause.status = status;
    }

    // Get connection requests
    const connectionRequests = await ConnectionRequest.findAll({
      where: whereClause,
      include: [
        {
          model: OrganizationProfile,
          as: 'organization',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'first_name', 'last_name', 'email']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Connection requests retrieved successfully',
      data: connectionRequests,
      count: connectionRequests.length
    });

  } catch (error) {
    console.error('Error getting connection requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve connection requests',
      error: error.message
    });
  }
};

// Accept a connection request
const acceptConnectionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // Get consultant profile
    const consultantProfile = await ConsultantProfile.findOne({
      where: { user_id }
    });

    if (!consultantProfile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    // Find the connection request
    const connectionRequest = await ConnectionRequest.findOne({
      where: {
        id: id,
        consultant_id: consultantProfile.id,
        status: 'pending'
      }
    });

    if (!connectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found or already processed'
      });
    }

    // Update status to accepted
    await connectionRequest.update({ status: 'accepted' });

    // Create conversation in messaging service for accepted connection
    try {
      const messagingServiceClient = require('../services/messagingServiceClient');
      
      // Get the organization's user_id
      const organizationProfile = await connectionRequest.getOrganization({
        include: [{
          model: require('../models').User,
          as: 'user',
          attributes: ['id']
        }]
      });
      
      // Get consultant's user_id 
      const consultantUserProfile = await require('../models').User.findByPk(user_id);
      
      if (organizationProfile && organizationProfile.user && consultantUserProfile) {
        const orgUserId = organizationProfile.user.id;
        const consultantUserId = consultantUserProfile.id;
        
        // Create initial message to establish conversation
        const initialMessage = {
          sender_id: consultantUserId,
          receiver_id: orgUserId,
          content: `Connection accepted! I'm ready to discuss potential collaboration opportunities.`,
          message_type: 'system'
        };
        
        await messagingServiceClient.sendMessage(initialMessage, req.headers.authorization?.split(' ')[1]);
        console.log(`[ConnectionRequest] Conversation created between consultant ${consultantUserId} and organization ${orgUserId}`);
      }
    } catch (messagingError) {
      console.error('Error creating conversation after connection acceptance:', messagingError);
      // Don't fail the connection acceptance if messaging fails
    }

    // Return updated request with details
    const updatedRequest = await ConnectionRequest.findByPk(id, {
      include: [
        {
          model: OrganizationProfile,
          as: 'organization',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      message: 'Connection request accepted successfully',
      data: updatedRequest
    });

  } catch (error) {
    console.error('Error accepting connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept connection request',
      error: error.message
    });
  }
};

// Decline a connection request
const declineConnectionRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    // Get consultant profile
    const consultantProfile = await ConsultantProfile.findOne({
      where: { user_id }
    });

    if (!consultantProfile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    // Find the connection request
    const connectionRequest = await ConnectionRequest.findOne({
      where: {
        id: id,
        consultant_id: consultantProfile.id,
        status: 'pending'
      }
    });

    if (!connectionRequest) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found or already processed'
      });
    }

    // Update status to declined
    await connectionRequest.update({ status: 'declined' });

    res.json({
      success: true,
      message: 'Connection request declined successfully',
      data: { id: connectionRequest.id, status: 'declined' }
    });

  } catch (error) {
    console.error('Error declining connection request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to decline connection request',
      error: error.message
    });
  }
};

// Get accepted connections for a consultant
const getConsultantConnections = async (req, res) => {
  try {
    const user_id = req.user.id;

    // Get consultant profile
    const consultantProfile = await ConsultantProfile.findOne({
      where: { user_id }
    });

    if (!consultantProfile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    // Get accepted connections
    const connections = await ConnectionRequest.findAll({
      where: {
        consultant_id: consultantProfile.id,
        status: 'accepted'
      },
      include: [
        {
          model: OrganizationProfile,
          as: 'organization',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        }
      ],
      order: [['updated_at', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Connections retrieved successfully',
      data: connections,
      count: connections.length
    });

  } catch (error) {
    console.error('Error getting connections:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve connections',
      error: error.message
    });
  }
};

// Get accepted connections for organization
const getOrganizationConnections = async (req, res) => {
  try {
    const user_id = req.user.id;

    // Get organization profile
    const organizationProfile = await OrganizationProfile.findOne({
      where: { user_id }
    });

    if (!organizationProfile) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    // Get accepted connections for this organization
    const connections = await ConnectionRequest.findAll({
      where: {
        organization_id: organizationProfile.id,
        status: 'accepted'
      },
      include: [
        {
          model: ConsultantProfile,
          as: 'consultant',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['first_name', 'last_name', 'email']
            }
          ]
        }
      ],
      order: [['updated_at', 'DESC']]
    });

    res.json({
      success: true,
      message: 'Organization connections retrieved successfully',
      data: connections,
      count: connections.length
    });

  } catch (error) {
    console.error('Error getting organization connections:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve organization connections',
      error: error.message
    });
  }
};

// Get connection status between organization and consultant
const getConnectionStatus = async (req, res) => {
  try {
    const { consultant_id } = req.params;
    const user_id = req.user.id;

    // Get organization profile
    const organizationProfile = await OrganizationProfile.findOne({
      where: { user_id }
    });

    if (!organizationProfile) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    // Find connection request
    const connectionRequest = await ConnectionRequest.findOne({
      where: {
        organization_id: organizationProfile.id,
        consultant_id: consultant_id
      }
    });

    if (!connectionRequest) {
      return res.json({
        success: true,
        message: 'No connection request found',
        data: { status: 'none' }
      });
    }

    res.json({
      success: true,
      message: 'Connection status retrieved successfully',
      data: {
        id: connectionRequest.id,
        status: connectionRequest.status,
        created_at: connectionRequest.created_at,
        updated_at: connectionRequest.updated_at
      }
    });

  } catch (error) {
    console.error('Error getting connection status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve connection status',
      error: error.message
    });
  }
};

module.exports = {
  sendConnectionRequest,
  getConsultantConnectionRequests,
  acceptConnectionRequest,
  declineConnectionRequest,
  getConsultantConnections,
  getOrganizationConnections,
  getConnectionStatus
};

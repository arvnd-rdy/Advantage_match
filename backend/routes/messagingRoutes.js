const express = require('express');
const router = express.Router();
const messagingServiceClient = require('../services/messagingServiceClient');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication middleware to all messaging routes
router.use(authenticateToken);

/**
 * GET /api/messaging/conversations
 * Get all conversations for the authenticated user
 */
router.get('/conversations', async (req, res) => {
  try {
    const userId = req.user.id;
    const authToken = req.headers.authorization?.split(' ')[1]; // Extract Bearer token
    console.log(`[MessagingRoutes] Getting conversations for user ${userId}`);
    
    const result = await messagingServiceClient.getConversations(userId, authToken);
    
    res.json({
      success: true,
      data: result.data || result,
      message: 'Conversations retrieved successfully'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Error getting conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversations',
      error: error.message
    });
  }
});

/**
 * GET /api/messaging/conversations/:otherUserId
 * Get messages between authenticated user and another user
 */
router.get('/conversations/:otherUserId', async (req, res) => {
  try {
    const userId = req.user.id;
    const { otherUserId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const authToken = req.headers.authorization?.split(' ')[1]; // Extract Bearer token
    
    // Validate otherUserId
    if (!otherUserId || isNaN(parseInt(otherUserId))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid otherUserId parameter'
      });
    }

    console.log(`[MessagingRoutes] Getting conversation between user ${userId} and ${otherUserId}`);
    
    const result = await messagingServiceClient.getConversation(
      userId, 
      parseInt(otherUserId), 
      parseInt(page), 
      parseInt(limit),
      authToken
    );
    
    res.json({
      success: true,
      data: result.data || result,
      message: 'Conversation retrieved successfully'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Error getting conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversation',
      error: error.message
    });
  }
});

/**
 * POST /api/messaging/conversations
 * Send a new message
 */
router.post('/conversations', async (req, res) => {
  try {
    const userId = req.user.id;
    const { recipient_id, content } = req.body;
    const authToken = req.headers.authorization?.split(' ')[1]; // Extract Bearer token
    
    // Validate required fields
    if (!recipient_id || !content) {
      return res.status(400).json({
        success: false,
        message: 'recipient_id and content are required'
      });
    }

    // Validate recipient_id is a number
    if (isNaN(parseInt(recipient_id))) {
      return res.status(400).json({
        success: false,
        message: 'recipient_id must be a valid number'
      });
    }

    // Prevent sending messages to self
    if (parseInt(recipient_id) === userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send message to yourself'
      });
    }

    const messageData = {
      sender_id: userId, // Enforce that sender_id matches authenticated user
      recipient_id: parseInt(recipient_id),
      content: content.trim(),
      message_type: 'text' // Add the expected message_type field
    };

    console.log(`[MessagingRoutes] Sending message from user ${userId} to ${recipient_id}`);
    
    const result = await messagingServiceClient.sendMessage(messageData, authToken);
    
    res.status(201).json({
      success: true,
      data: result.data || result,
      message: 'Message sent successfully'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Error sending message:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message
    });
  }
});

/**
 * POST /api/messaging/messages/:messageId/read
 * Mark a message as read
 */
router.post('/messages/:messageId/read', async (req, res) => {
  try {
    const userId = req.user.id;
    const { messageId } = req.params;
    const authToken = req.headers.authorization?.split(' ')[1]; // Extract Bearer token
    
    // Validate messageId
    if (!messageId || isNaN(parseInt(messageId))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid messageId parameter'
      });
    }

    console.log(`[MessagingRoutes] Marking message ${messageId} as read by user ${userId}`);
    
    const result = await messagingServiceClient.markMessageAsRead(
      parseInt(messageId), 
      userId,
      authToken
    );
    
    res.json({
      success: true,
      data: result.data || result,
      message: 'Message marked as read successfully'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Error marking message as read:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark message as read',
      error: error.message
    });
  }
});

/**
 * GET /api/messaging/unread-count
 * Get unread message count for the authenticated user
 */
router.get('/unread-count', async (req, res) => {
  try {
    const userId = req.user.id;
    const authToken = req.headers.authorization?.split(' ')[1]; // Extract Bearer token
    console.log(`[MessagingRoutes] Getting unread count for user ${userId}`);
    
    const result = await messagingServiceClient.getUnreadCount(userId, authToken);
    
    res.json({
      success: true,
      data: result.data || result,
      message: 'Unread count retrieved successfully'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Error getting unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve unread count',
      error: error.message
    });
  }
});

/**
 * GET /api/messaging/health
 * Health check endpoint for messaging service
 */
router.get('/health', async (req, res) => {
  try {
    const result = await messagingServiceClient.healthCheck();
    
    res.json({
      success: true,
      data: result,
      message: 'Messaging service is healthy'
    });
  } catch (error) {
    console.error('[MessagingRoutes] Messaging service health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Messaging service is unavailable',
      error: error.message
    });
  }
});

module.exports = router;

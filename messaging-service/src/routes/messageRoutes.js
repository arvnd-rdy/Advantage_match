const express = require('express');
const messageController = require('../controllers/messageController');
const { authenticateToken } = require('../middleware/auth');
const { validateMessage, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get conversation between two users (matching backend expectation)
router.get('/conversations/:userId/:otherUserId', authenticateToken, validatePagination, messageController.getConversation);

// Send a new message
router.post('/send', authenticateToken, validateMessage, messageController.sendMessage);

// Mark message as read
router.patch('/:messageId/read', authenticateToken, messageController.markAsRead);

// Get user's conversations
router.get('/conversations/:userId', authenticateToken, messageController.getConversations);

// Get unread message count (matching backend expectation)
router.get('/unread-count/:userId', authenticateToken, messageController.getUnreadCount);

module.exports = router;

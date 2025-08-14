const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const connectionController = require('../controllers/connectionController');

// All routes require authentication
router.use(authenticateToken);

// Send connection request
router.post('/send', connectionController.sendConnectionRequest);

// Accept connection request
router.put('/:connectionId/accept', connectionController.acceptConnectionRequest);

// Reject connection request
router.put('/:connectionId/reject', connectionController.rejectConnectionRequest);

// Remove connection
router.delete('/:connectionId', connectionController.removeConnection);

// Get user's connections (accepted)
router.get('/connections', connectionController.getConnections);

// Get pending connection requests (received)
router.get('/pending', connectionController.getPendingRequests);

// Get sent connection requests (pending)
router.get('/sent', connectionController.getSentRequests);

// Check connection status with another user
router.get('/status/:otherUserId', connectionController.checkConnectionStatus);

module.exports = router; 
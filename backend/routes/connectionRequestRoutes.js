const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  sendConnectionRequest,
  getConsultantConnectionRequests,
  acceptConnectionRequest,
  declineConnectionRequest,
  getConsultantConnections,
  getOrganizationConnections,
  getConnectionStatus
} = require('../controllers/connectionRequestController');

// ========== ORGANIZATION ROUTES ==========

// Send connection request to consultant
// POST /api/connection-requests
router.post('/', authenticateToken, sendConnectionRequest);

// Get connection status with specific consultant
// GET /api/connection-requests/status/:consultant_id
router.get('/status/:consultant_id', authenticateToken, getConnectionStatus);

// Get accepted connections for organization
// GET /api/connection-requests/organization/connections
router.get('/organization/connections', authenticateToken, getOrganizationConnections);

// ========== CONSULTANT ROUTES ==========

// Get accepted connections for consultant (MUST come before /consultant)
// GET /api/connection-requests/consultant/connections
router.get('/consultant/connections', authenticateToken, getConsultantConnections);

// Get connection requests for consultant
// GET /api/connection-requests/consultant?status=pending|accepted|declined|all
router.get('/consultant', authenticateToken, getConsultantConnectionRequests);

// Accept connection request
// PUT /api/connection-requests/:id/accept
router.put('/:id/accept', authenticateToken, acceptConnectionRequest);

// Decline connection request
// PUT /api/connection-requests/:id/decline
router.put('/:id/decline', authenticateToken, declineConnectionRequest);

module.exports = router;

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Public routes
router.get('/:id', userController.getUserById);
router.get('/:id/public-profile', userController.getPublicProfile);

// Protected routes (require authentication)
router.get('/', authenticateToken, requireRole(['admin']), userController.getAllUsers);
router.get('/me/profile', authenticateToken, userController.getCurrentUserProfile);
router.put('/me/profile', authenticateToken, userController.updateProfile);
router.put('/me/settings', authenticateToken, userController.updateSettings);
router.put('/me/preferences', authenticateToken, userController.updatePreferences);
router.get('/me/activity', authenticateToken, userController.getUserActivity);
router.post('/me/deactivate', authenticateToken, userController.deactivateAccount);
router.post('/me/reactivate', authenticateToken, userController.reactivateAccount);

// Admin only routes
router.put('/:id/role', authenticateToken, requireRole(['admin']), userController.updateUserRole);
router.put('/:id/status', authenticateToken, requireRole(['admin']), userController.updateUserStatus);
router.delete('/:id', authenticateToken, requireRole(['admin']), userController.deleteUser);

module.exports = router;
const express = require('express');
const router = express.Router();
const adminActionController = require('../controllers/adminActionController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require admin authentication
router.use(authenticateToken, requireRole(['admin']));

// User management actions
router.post('/users/:userId/suspend', adminActionController.suspendUser);
router.post('/users/:userId/unsuspend', adminActionController.unsuspendUser);
router.post('/users/:userId/ban', adminActionController.banUser);
router.post('/users/:userId/unban', adminActionController.unbanUser);
router.post('/users/:userId/verify', adminActionController.verifyUser);
router.delete('/users/:userId', adminActionController.deleteUser);

// Content moderation
router.post('/consultants/:consultantId/approve', adminActionController.approveConsultant);
router.post('/consultants/:consultantId/reject', adminActionController.rejectConsultant);
router.post('/organizations/:orgId/approve', adminActionController.approveOrganization);
router.post('/organizations/:orgId/reject', adminActionController.rejectOrganization);

// Content management
router.post('/posts/:postId/moderate', adminActionController.moderatePost);
router.post('/reviews/:reviewId/moderate', adminActionController.moderateReview);
router.post('/messages/:messageId/moderate', adminActionController.moderateMessage);
router.delete('/content/:contentType/:contentId', adminActionController.deleteContent);

// System actions
router.post('/system/maintenance', adminActionController.enableMaintenance);
router.delete('/system/maintenance', adminActionController.disableMaintenance);
router.post('/system/backup', adminActionController.createBackup);
router.post('/system/cache/clear', adminActionController.clearCache);

// Notification broadcasts
router.post('/notifications/broadcast', adminActionController.broadcastNotification);
router.post('/notifications/user/:userId', adminActionController.sendUserNotification);
router.post('/notifications/role/:role', adminActionController.sendRoleNotification);

// Audit logs
router.get('/audit-logs', adminActionController.getAuditLogs);
router.get('/audit-logs/:actionId', adminActionController.getAuditLogDetail);

// Platform settings
router.put('/settings/platform', adminActionController.updatePlatformSettings);
router.put('/settings/features', adminActionController.updateFeatureFlags);
router.put('/settings/limits', adminActionController.updatePlatformLimits);

module.exports = router;
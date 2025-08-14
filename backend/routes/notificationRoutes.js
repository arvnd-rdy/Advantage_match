const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get notifications
router.get('/', notificationController.getNotifications);
router.get('/unread', notificationController.getUnreadNotifications);
router.get('/count', notificationController.getNotificationCount);
router.get('/:id', notificationController.getNotificationById);

// Mark notifications as read
router.put('/:id/read', notificationController.markAsRead);
router.put('/mark-all-read', notificationController.markAllAsRead);
router.put('/bulk-read', notificationController.bulkMarkAsRead);

// Delete notifications
router.delete('/:id', notificationController.deleteNotification);
router.delete('/bulk-delete', notificationController.bulkDeleteNotifications);
router.delete('/clear-all', notificationController.clearAllNotifications);

// Notification preferences
router.get('/preferences/settings', notificationController.getNotificationSettings);
router.put('/preferences/settings', notificationController.updateNotificationSettings);
router.put('/preferences/email', notificationController.updateEmailPreferences);
router.put('/preferences/push', notificationController.updatePushPreferences);

// Push notification registration
router.post('/push/register', notificationController.registerPushDevice);
router.delete('/push/unregister', notificationController.unregisterPushDevice);

// Notification templates (admin only)
router.get('/admin/templates', requireRole(['admin']), notificationController.getNotificationTemplates);
router.post('/admin/templates', requireRole(['admin']), notificationController.createNotificationTemplate);
router.put('/admin/templates/:id', requireRole(['admin']), notificationController.updateNotificationTemplate);
router.delete('/admin/templates/:id', requireRole(['admin']), notificationController.deleteNotificationTemplate);

module.exports = router;
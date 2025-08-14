const express = require('express');
const router = express.Router();
const userSubscriptionController = require('../controllers/userSubscriptionController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Public routes
router.get('/plans', userSubscriptionController.getSubscriptionPlans);
router.get('/plans/:planId', userSubscriptionController.getPlanDetails);

// All other routes require authentication
router.use(authenticateToken);

// Current subscription management
router.get('/me', userSubscriptionController.getCurrentSubscription);
router.post('/subscribe/:planId', userSubscriptionController.subscribe);
router.put('/upgrade/:planId', userSubscriptionController.upgradeSubscription);
router.put('/downgrade/:planId', userSubscriptionController.downgradeSubscription);
router.post('/cancel', userSubscriptionController.cancelSubscription);
router.post('/reactivate', userSubscriptionController.reactivateSubscription);

// Payment and billing
router.get('/billing-history', userSubscriptionController.getBillingHistory);
router.get('/invoices', userSubscriptionController.getInvoices);
router.get('/invoices/:invoiceId', userSubscriptionController.getInvoiceDetails);
router.post('/payment-methods', userSubscriptionController.addPaymentMethod);
router.get('/payment-methods', userSubscriptionController.getPaymentMethods);
router.put('/payment-methods/:methodId', userSubscriptionController.updatePaymentMethod);
router.delete('/payment-methods/:methodId', userSubscriptionController.removePaymentMethod);
router.put('/payment-methods/:methodId/default', userSubscriptionController.setDefaultPaymentMethod);

// Usage and limits
router.get('/usage', userSubscriptionController.getCurrentUsage);
router.get('/limits', userSubscriptionController.getSubscriptionLimits);
router.get('/features', userSubscriptionController.getAvailableFeatures);

// Subscription analytics
router.get('/analytics', userSubscriptionController.getSubscriptionAnalytics);

// Webhooks for payment processing
router.post('/webhooks/stripe', userSubscriptionController.handleStripeWebhook);
router.post('/webhooks/paypal', userSubscriptionController.handlePayPalWebhook);

// Admin routes
router.get('/admin/all', requireRole(['admin']), userSubscriptionController.getAllSubscriptions);
router.put('/admin/:userId/subscription', requireRole(['admin']), userSubscriptionController.updateUserSubscription);
router.post('/admin/plans', requireRole(['admin']), userSubscriptionController.createSubscriptionPlan);
router.put('/admin/plans/:planId', requireRole(['admin']), userSubscriptionController.updateSubscriptionPlan);
router.delete('/admin/plans/:planId', requireRole(['admin']), userSubscriptionController.deleteSubscriptionPlan);

module.exports = router;
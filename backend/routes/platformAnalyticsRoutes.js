const express = require('express');
const router = express.Router();
const platformAnalyticsController = require('../controllers/platformAnalyticsController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require admin authentication
router.use(authenticateToken, requireRole(['admin']));

// User analytics
router.get('/users/overview', platformAnalyticsController.getUserOverview);
router.get('/users/growth', platformAnalyticsController.getUserGrowth);
router.get('/users/activity', platformAnalyticsController.getUserActivity);
router.get('/users/retention', platformAnalyticsController.getUserRetention);

// Platform metrics
router.get('/platform/overview', platformAnalyticsController.getPlatformOverview);
router.get('/platform/revenue', platformAnalyticsController.getRevenueAnalytics);
router.get('/platform/engagement', platformAnalyticsController.getEngagementMetrics);
router.get('/platform/performance', platformAnalyticsController.getPerformanceMetrics);

// Content analytics
router.get('/content/projects', platformAnalyticsController.getProjectAnalytics);
router.get('/content/messages', platformAnalyticsController.getMessageAnalytics);
router.get('/content/reviews', platformAnalyticsController.getReviewAnalytics);

// Business analytics
router.get('/business/matching', platformAnalyticsController.getMatchingAnalytics);
router.get('/business/completion-rates', platformAnalyticsController.getCompletionRates);
router.get('/business/disputes', platformAnalyticsController.getDisputeAnalytics);

// Financial analytics
router.get('/financial/transactions', platformAnalyticsController.getTransactionAnalytics);
router.get('/financial/subscription', platformAnalyticsController.getSubscriptionAnalytics);
router.get('/financial/commission', platformAnalyticsController.getCommissionAnalytics);

// Custom reports
router.post('/reports/generate', platformAnalyticsController.generateCustomReport);
router.get('/reports/scheduled', platformAnalyticsController.getScheduledReports);
router.post('/reports/schedule', platformAnalyticsController.scheduleReport);

module.exports = router;
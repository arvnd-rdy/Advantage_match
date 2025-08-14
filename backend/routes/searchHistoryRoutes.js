const express = require('express');
const router = express.Router();
const searchHistoryController = require('../controllers/searchHistoryController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// User search history
router.get('/my-history', searchHistoryController.getMySearchHistory);
router.post('/save', searchHistoryController.saveSearch);
router.delete('/clear', searchHistoryController.clearSearchHistory);
router.delete('/:searchId', searchHistoryController.deleteSearchItem);

// Search suggestions
router.get('/suggestions', searchHistoryController.getSearchSuggestions);
router.get('/popular', searchHistoryController.getPopularSearches);

// Admin analytics
router.get('/admin/trends', requireRole(['admin']), searchHistoryController.getSearchTrends);
router.get('/admin/analytics', requireRole(['admin']), searchHistoryController.getSearchAnalytics);

module.exports = router;
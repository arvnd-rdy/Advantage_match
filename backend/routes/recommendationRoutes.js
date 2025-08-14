const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendationController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Organization recommendations
router.get('/consultants', requireRole(['organization']), recommendationController.getRecommendedConsultants);
router.get('/consultants/for-project/:projectId', requireRole(['organization']), recommendationController.getConsultantsForProject);
router.get('/consultants/similar/:consultantId', requireRole(['organization']), recommendationController.getSimilarConsultants);
router.get('/trending', requireRole(['organization']), recommendationController.getTrendingConsultants);
router.get('/featured', requireRole(['organization']), recommendationController.getFeaturedConsultants);

// Consultant recommendations
router.get('/jobs', requireRole(['consultant']), recommendationController.getRecommendedJobs);
router.get('/organizations', requireRole(['consultant']), recommendationController.getRecommendedOrganizations);
router.get('/skills', requireRole(['consultant']), recommendationController.getRecommendedSkills);

// Personalized recommendations (auto-detects user role)
router.get('/personalized', recommendationController.getPersonalizedRecommendations);

// Feedback on recommendations
router.post('/:recommendationId/feedback', recommendationController.submitRecommendationFeedback);
router.post('/:recommendationId/interested', recommendationController.markAsInterested);
router.post('/:recommendationId/not-interested', recommendationController.markAsNotInterested);

// Recommendation preferences
router.get('/preferences', recommendationController.getRecommendationPreferences);
router.put('/preferences', recommendationController.updateRecommendationPreferences);

// Training data for recommendations
router.post('/interactions', recommendationController.recordInteraction);
router.post('/view/:itemType/:itemId', recommendationController.recordView);
router.post('/click/:itemType/:itemId', recommendationController.recordClick);

// Admin routes for recommendation tuning
router.get('/admin/analytics', requireRole(['admin']), recommendationController.getRecommendationAnalytics);
router.put('/admin/weights', requireRole(['admin']), recommendationController.updateRecommendationWeights);
router.post('/admin/retrain', requireRole(['admin']), recommendationController.retrainRecommendationModel);

module.exports = router;
const express = require('express');
const router = express.Router();
const organizationProfileController = require('../controllers/organizationProfileController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { upload, processLogo } = require('../middleware/upload');

// Protected routes (require authentication) - must come before /:userId routes to avoid conflicts
router.get('/me', authenticateToken, requireRole(['organization']), organizationProfileController.getProfile);

// Public routes
router.get('/search', organizationProfileController.searchProfiles);
router.get('/featured', organizationProfileController.getFeaturedProfiles);
router.get('/by-industry/:industry', organizationProfileController.getByIndustry);
router.get('/:userId', organizationProfileController.getPublicProfile);
router.get('/:userId/reviews', organizationProfileController.getProfileReviews);
router.get('/:userId/active-jobs', organizationProfileController.getActiveJobs);

// Other protected routes
router.get('/me/profile', authenticateToken, requireRole(['organization']), organizationProfileController.getProfile);
router.put('/me/profile', authenticateToken, requireRole(['organization']), organizationProfileController.updateProfile);
router.put('/me/step-1', authenticateToken, requireRole(['organization']), organizationProfileController.updateStep1BasicInfo);
router.put('/me/company-info', authenticateToken, requireRole(['organization']), organizationProfileController.updateCompanyInfo);
router.put('/me/contact-info', authenticateToken, requireRole(['organization']), organizationProfileController.updateContactInfo);
router.put('/me/preferences', authenticateToken, requireRole(['organization']), organizationProfileController.updatePreferences);
router.put('/me/visibility', authenticateToken, requireRole(['organization']), organizationProfileController.updateVisibility);
router.delete('/me/profile', authenticateToken, requireRole(['organization']), organizationProfileController.deleteProfile);

// Logo upload route (protected)
router.post('/me/logo', authenticateToken, requireRole(['organization']), upload, processLogo, organizationProfileController.uploadLogo);
router.delete('/me/logo', authenticateToken, requireRole(['organization']), organizationProfileController.removeLogo);

// Organization analytics
router.get('/me/analytics', authenticateToken, requireRole(['organization']), organizationProfileController.getProfileAnalytics);
router.get('/me/engagement', authenticateToken, requireRole(['organization']), organizationProfileController.getEngagementMetrics);

module.exports = router;
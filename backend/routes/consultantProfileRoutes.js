const express = require('express');
const router = express.Router();
const consultantProfileController = require('../controllers/consultantProfileController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { upload, processAvatar } = require('../middleware/upload');

// Public routes
router.get('/search', consultantProfileController.searchConsultants);
router.get('/featured', consultantProfileController.getFeaturedProfiles);
router.get('/by-skills/:skills', consultantProfileController.getBySkills);
router.get('/profile/:profileId', consultantProfileController.getProfileById);  // Get by profile ID
router.get('/:userId', consultantProfileController.getPublicProfile);  // Get by user ID
router.get('/:userId/reviews', consultantProfileController.getProfileReviews);
router.get('/:userId/portfolio', consultantProfileController.getProfilePortfolio);

// Protected routes (require authentication)
router.get('/me/profile', authenticateToken, requireRole(['consultant']), consultantProfileController.getProfile);
router.put('/me/profile', authenticateToken, requireRole(['consultant']), consultantProfileController.updateProfile);
router.put('/me/step-1', authenticateToken, requireRole(['consultant']), consultantProfileController.updateStep1PersonalDetails);
router.put('/me/availability', authenticateToken, requireRole(['consultant']), consultantProfileController.updateAvailability);
router.put('/me/rates', authenticateToken, requireRole(['consultant']), consultantProfileController.updateRates);
router.put('/me/skills', authenticateToken, requireRole(['consultant']), consultantProfileController.updateSkills);
router.put('/me/bio', authenticateToken, requireRole(['consultant']), consultantProfileController.updateBio);
router.put('/me/visibility', authenticateToken, requireRole(['consultant']), consultantProfileController.updateVisibility);
router.delete('/me/profile', authenticateToken, requireRole(['consultant']), consultantProfileController.deleteProfile);

// Avatar upload route (protected)
router.post('/me/avatar', authenticateToken, requireRole(['consultant']), upload, processAvatar, consultantProfileController.uploadAvatar);
router.delete('/me/avatar', authenticateToken, requireRole(['consultant']), consultantProfileController.removeAvatar);

// Profile analytics (consultant only)
router.get('/me/analytics', authenticateToken, requireRole(['consultant']), consultantProfileController.getProfileAnalytics);
router.get('/me/views', authenticateToken, requireRole(['consultant']), consultantProfileController.getProfileViews);

module.exports = router;
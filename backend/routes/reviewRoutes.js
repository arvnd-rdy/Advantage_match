const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Public routes - viewing reviews
router.get('/consultant/:consultantId', reviewController.getConsultantReviews);
router.get('/organization/:organizationId', reviewController.getOrganizationReviews);
router.get('/consultant/:consultantId/summary', reviewController.getConsultantReviewSummary);
router.get('/organization/:organizationId/summary', reviewController.getOrganizationReviewSummary);

// All other routes require authentication
router.use(authenticateToken);

// Creating reviews after project completion
router.post('/consultant/:consultantId', requireRole(['organization']), reviewController.reviewConsultant);
router.post('/organization/:organizationId', requireRole(['consultant']), reviewController.reviewOrganization);
router.post('/project/:projectId/mutual', reviewController.createMutualReviews);

// Managing own reviews
router.get('/received', reviewController.getReceivedReviews);
router.get('/given', reviewController.getGivenReviews);
router.put('/:reviewId/response', reviewController.respondToReview);
router.post('/:reviewId/report', reviewController.reportReview);

// Review interactions
router.post('/:reviewId/helpful', reviewController.markReviewHelpful);
router.delete('/:reviewId/helpful', reviewController.unmarkReviewHelpful);
router.post('/:reviewId/flag', reviewController.flagReview);

// Review analytics
router.get('/me/analytics', reviewController.getMyReviewAnalytics);
router.get('/trends', reviewController.getReviewTrends);

// Admin routes
router.get('/admin/pending', requireRole(['admin']), reviewController.getPendingReviews);
router.put('/admin/:reviewId/moderate', requireRole(['admin']), reviewController.moderateReview);
router.delete('/admin/:reviewId', requireRole(['admin']), reviewController.deleteReview);
router.get('/admin/analytics', requireRole(['admin']), reviewController.getReviewAnalytics);

module.exports = router;
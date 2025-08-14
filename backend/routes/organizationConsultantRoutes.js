const express = require('express');
const router = express.Router();
const organizationConsultantController = require('../controllers/organizationConsultantController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Organization routes - managing consultants
router.get('/my-consultants', requireRole(['organization']), organizationConsultantController.getMyConsultants);
router.get('/search', requireRole(['organization']), organizationConsultantController.searchConsultants);
router.get('/recommended', requireRole(['organization']), organizationConsultantController.getRecommendedConsultants);
router.post('/invite/:consultantId', requireRole(['organization']), organizationConsultantController.inviteConsultant);
router.post('/hire/:consultantId', requireRole(['organization']), organizationConsultantController.hireConsultant);
router.delete('/remove/:consultantId', requireRole(['organization']), organizationConsultantController.removeConsultant);

// Consultant relationship management
router.get('/relationships', requireRole(['organization']), organizationConsultantController.getConsultantRelationships);
router.put('/relationships/:consultantId', requireRole(['organization']), organizationConsultantController.updateRelationship);
router.get('/relationships/:consultantId/history', requireRole(['organization']), organizationConsultantController.getWorkHistory);

// Favorites and shortlists
router.get('/favorites', requireRole(['organization']), organizationConsultantController.getFavoriteConsultants);
router.post('/favorites/:consultantId', requireRole(['organization']), organizationConsultantController.addToFavorites);
router.delete('/favorites/:consultantId', requireRole(['organization']), organizationConsultantController.removeFromFavorites);

// Team management
router.get('/teams', requireRole(['organization']), organizationConsultantController.getTeams);
router.post('/teams', requireRole(['organization']), organizationConsultantController.createTeam);
router.put('/teams/:teamId', requireRole(['organization']), organizationConsultantController.updateTeam);
router.delete('/teams/:teamId', requireRole(['organization']), organizationConsultantController.deleteTeam);
router.post('/teams/:teamId/members/:consultantId', requireRole(['organization']), organizationConsultantController.addTeamMember);
router.delete('/teams/:teamId/members/:consultantId', requireRole(['organization']), organizationConsultantController.removeTeamMember);

// Performance tracking
router.get('/performance/:consultantId', requireRole(['organization']), organizationConsultantController.getConsultantPerformance);
router.post('/performance/:consultantId/review', requireRole(['organization']), organizationConsultantController.createPerformanceReview);

// Consultant routes - viewing organizations
router.get('/my-organizations', requireRole(['consultant']), organizationConsultantController.getMyOrganizations);
router.get('/organization-invites', requireRole(['consultant']), organizationConsultantController.getOrganizationInvites);
router.post('/invites/:inviteId/accept', requireRole(['consultant']), organizationConsultantController.acceptInvite);
router.post('/invites/:inviteId/decline', requireRole(['consultant']), organizationConsultantController.declineInvite);

// Mutual routes
router.get('/connection/:userId', organizationConsultantController.getConnectionStatus);
router.post('/connect/:userId', organizationConsultantController.requestConnection);
router.post('/connections/:connectionId/accept', organizationConsultantController.acceptConnection);
router.delete('/connections/:connectionId', organizationConsultantController.removeConnection);

module.exports = router;
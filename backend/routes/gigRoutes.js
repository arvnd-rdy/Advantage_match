const express = require('express');
const router = express.Router();
const gigController = require('../controllers/gigController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Public routes
router.get('/public', gigController.getPublicGigs);
router.get('/public/featured', gigController.getFeaturedGigs);
router.get('/public/search', gigController.searchPublicGigs);
router.get('/public/:id', gigController.getPublicGigById);

// All other routes require authentication
router.use(authenticateToken);

// Organization routes (gig creators)
router.post('/', requireRole(['organization']), gigController.createGig);
router.get('/my-gigs', requireRole(['organization']), gigController.getMyGigs);
router.put('/:id', requireRole(['organization']), gigController.updateGig);
router.put('/:id/status', requireRole(['organization']), gigController.updateGigStatus);
router.delete('/:id', requireRole(['organization']), gigController.deleteGig);

// Consultant routes (gig workers)
router.get('/available', requireRole(['consultant']), gigController.getAvailableGigs);
router.post('/:id/apply', requireRole(['consultant']), gigController.applyToGig);
router.get('/my-applications', requireRole(['consultant']), gigController.getMyApplications);
router.get('/my-active-gigs', requireRole(['consultant']), gigController.getMyActiveGigs);
router.put('/applications/:applicationId', requireRole(['consultant']), gigController.updateApplication);
router.delete('/applications/:applicationId', requireRole(['consultant']), gigController.withdrawApplication);

// Gig management (both roles)
router.get('/:id', gigController.getGigById);
router.get('/:id/applications', gigController.getGigApplications);
router.post('/:id/hire/:consultantId', requireRole(['organization']), gigController.hireConsultant);
router.post('/:id/complete', gigController.markGigComplete);
router.post('/:id/review', gigController.submitGigReview);

// Gig tracking and milestones
router.get('/:id/milestones', gigController.getGigMilestones);
router.post('/:id/milestones', requireRole(['organization']), gigController.createMilestone);
router.put('/milestones/:milestoneId', gigController.updateMilestone);
router.post('/milestones/:milestoneId/complete', gigController.completeMilestone);

// Time tracking
router.get('/:id/time-entries', gigController.getTimeEntries);
router.post('/:id/time-entries', requireRole(['consultant']), gigController.createTimeEntry);
router.put('/time-entries/:entryId', requireRole(['consultant']), gigController.updateTimeEntry);
router.delete('/time-entries/:entryId', requireRole(['consultant']), gigController.deleteTimeEntry);

// Payments and invoicing
router.get('/:id/invoices', gigController.getGigInvoices);
router.post('/:id/invoices', requireRole(['consultant']), gigController.createInvoice);
router.put('/invoices/:invoiceId/status', requireRole(['organization']), gigController.updateInvoiceStatus);

// Admin routes
router.get('/admin/all', requireRole(['admin']), gigController.getAllGigs);
router.put('/admin/:id/moderate', requireRole(['admin']), gigController.moderateGig);

module.exports = router;
const express = require('express');
const router = express.Router();
const onboardingController = require('../controllers/onboardingController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get onboarding status
router.get('/status', onboardingController.getOnboardingStatus);

// Generic save endpoints (used by frontend service)
router.post('/consultant/step', requireRole(['consultant']), onboardingController.saveConsultantStep);
router.post('/organization/step', requireRole(['organization']), onboardingController.saveOrganizationStep);

// Consultant onboarding routes (individual step endpoints)
router.post('/consultant/step-1', requireRole(['consultant']), onboardingController.saveConsultantStep1);
router.post('/consultant/step-2', requireRole(['consultant']), onboardingController.saveConsultantStep2);
router.post('/consultant/step-3', requireRole(['consultant']), onboardingController.saveConsultantStep3);
router.post('/consultant/step-4', requireRole(['consultant']), onboardingController.saveConsultantStep4);
router.post('/consultant/step-5', requireRole(['consultant']), onboardingController.saveConsultantStep5);
router.post('/consultant/step-6', requireRole(['consultant']), onboardingController.saveConsultantStep6);
router.post('/consultant/step-7', requireRole(['consultant']), onboardingController.saveConsultantStep7);
router.post('/consultant/step-8', requireRole(['consultant']), onboardingController.saveConsultantStep8);
router.post('/consultant/step-9', requireRole(['consultant']), onboardingController.saveConsultantStep9);
router.post('/consultant/step-10', requireRole(['consultant']), onboardingController.saveConsultantStep10);
router.post('/consultant/step-11', requireRole(['consultant']), onboardingController.saveConsultantStep11);
router.post('/consultant/complete', requireRole(['consultant']), onboardingController.completeConsultantOnboarding);

// Organization onboarding routes (individual step endpoints)
router.post('/organization/step-1', requireRole(['organization']), onboardingController.saveOrganizationStep1);
router.post('/organization/step-2', requireRole(['organization']), onboardingController.saveOrganizationStep2);
router.post('/organization/step-3a', requireRole(['organization']), onboardingController.saveOrganizationStep3a);
router.post('/organization/step-3b', requireRole(['organization']), onboardingController.saveOrganizationStep3b);
router.post('/organization/step-4a', requireRole(['organization']), onboardingController.saveOrganizationStep4a);
router.post('/organization/step-4b', requireRole(['organization']), onboardingController.saveOrganizationStep4b);
router.post('/organization/step-4c', requireRole(['organization']), onboardingController.saveOrganizationStep4c);
router.post('/organization/step-4d', requireRole(['organization']), onboardingController.saveOrganizationStep4d);
router.post('/organization/step-5', requireRole(['organization']), onboardingController.saveOrganizationStep5);
router.post('/organization/step-6', requireRole(['organization']), onboardingController.saveOrganizationStep6);
router.post('/organization/step-7', requireRole(['organization']), onboardingController.saveOrganizationStep7);
router.post('/organization/complete', requireRole(['organization']), onboardingController.completeOrganizationOnboarding);

// Generic onboarding completion/management endpoints
router.post('/complete', onboardingController.completeOnboarding);
router.post('/skip', onboardingController.skipOnboarding);
router.post('/reset', onboardingController.resetOnboarding);

module.exports = router;
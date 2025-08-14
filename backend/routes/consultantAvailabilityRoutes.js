const express = require('express');
const router = express.Router();
const consultantAvailabilityController = require('../controllers/consultantAvailabilityController');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Public routes (for organizations to check availability)
router.get('/public/:consultantId', consultantAvailabilityController.getPublicAvailability);
router.get('/public/:consultantId/slots/:date', consultantAvailabilityController.getAvailableSlots);

// All other routes require authentication
router.use(authenticateToken);

// Consultant availability management
router.get('/me', requireRole(['consultant']), consultantAvailabilityController.getMyAvailability);
router.post('/me', requireRole(['consultant']), consultantAvailabilityController.createAvailability);
router.put('/me', requireRole(['consultant']), consultantAvailabilityController.updateAvailability);
router.delete('/me/:id', requireRole(['consultant']), consultantAvailabilityController.deleteAvailability);

// Weekly schedule management
router.get('/me/schedule', requireRole(['consultant']), consultantAvailabilityController.getWeeklySchedule);
router.put('/me/schedule', requireRole(['consultant']), consultantAvailabilityController.updateWeeklySchedule);
router.post('/me/schedule/bulk', requireRole(['consultant']), consultantAvailabilityController.bulkUpdateSchedule);

// Time off and exceptions
router.get('/me/time-off', requireRole(['consultant']), consultantAvailabilityController.getTimeOff);
router.post('/me/time-off', requireRole(['consultant']), consultantAvailabilityController.createTimeOff);
router.put('/me/time-off/:id', requireRole(['consultant']), consultantAvailabilityController.updateTimeOff);
router.delete('/me/time-off/:id', requireRole(['consultant']), consultantAvailabilityController.deleteTimeOff);

// Meeting/booking management
router.get('/me/bookings', requireRole(['consultant']), consultantAvailabilityController.getMyBookings);
router.post('/book/:consultantId', requireRole(['organization']), consultantAvailabilityController.bookSlot);
router.put('/bookings/:id/confirm', requireRole(['consultant']), consultantAvailabilityController.confirmBooking);
router.put('/bookings/:id/reschedule', consultantAvailabilityController.rescheduleBooking);
router.delete('/bookings/:id', consultantAvailabilityController.cancelBooking);

// Availability preferences
router.get('/me/preferences', requireRole(['consultant']), consultantAvailabilityController.getAvailabilityPreferences);
router.put('/me/preferences', requireRole(['consultant']), consultantAvailabilityController.updateAvailabilityPreferences);

// Calendar integration
router.get('/me/calendar-sync', requireRole(['consultant']), consultantAvailabilityController.getCalendarSyncStatus);
router.post('/me/calendar-sync', requireRole(['consultant']), consultantAvailabilityController.enableCalendarSync);
router.delete('/me/calendar-sync', requireRole(['consultant']), consultantAvailabilityController.disableCalendarSync);

// Analytics
router.get('/me/booking-analytics', requireRole(['consultant']), consultantAvailabilityController.getBookingAnalytics);

module.exports = router;
const { ConsultantAvailability, CalendarAvailability, BlockedDate, User, ConsultantProfile, Meeting, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get public availability for a consultant
exports.getPublicAvailability = async (req, res) => {
  try {
    const { consultantId } = req.params;

    const consultant = await User.findOne({
      where: { id: consultantId, user_type: 'consultant', status: 'active' }
    });

    if (!consultant) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found'
      });
    }

    const weeklyAvailability = await ConsultantAvailability.findAll({
      where: { consultant_id: consultantId },
      order: [['day_of_week', 'ASC'], ['start_time', 'ASC']]
    });

    const blockedDates = await BlockedDate.findAll({
      where: { 
        consultant_id: consultantId,
        end_date: { [Op.gte]: new Date() }
      },
      order: [['start_date', 'ASC']]
    });

    res.json({
      success: true,
      data: {
        consultantId,
        consultantName: `${consultant.first_name} ${consultant.last_name}`,
        weeklyAvailability,
        blockedDates
      }
    });

  } catch (error) {
    console.error('Get public availability error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      consultantId: req.params.consultantId
    });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch availability',
      error: error.message
    });
  }
};

// Get available slots for a specific date
exports.getAvailableSlots = async (req, res) => {
  try {
    const { consultantId, date } = req.params;
    const requestedDate = new Date(date);
    const dayOfWeek = requestedDate.getDay();

    // Check if date is blocked
    const isBlocked = await BlockedDate.findOne({
      where: {
        consultant_id: consultantId,
        start_date: { [Op.lte]: requestedDate },
        end_date: { [Op.gte]: requestedDate }
      }
    });

    if (isBlocked) {
      return res.json({
        success: true,
        data: {
          date: requestedDate,
          available: false,
          reason: 'Date is blocked',
          slots: []
        }
      });
    }

    // Get weekly availability for this day
    const weeklySlots = await ConsultantAvailability.findAll({
      where: {
        consultant_id: consultantId,
        day_of_week: dayOfWeek,
        is_available: true
      },
      order: [['start_time', 'ASC']]
    });

    // Check for specific date overrides
    const dateOverrides = await CalendarAvailability.findAll({
      where: {
        consultant_id: consultantId,
        date: requestedDate
      }
    });

    // Get existing meetings for this date
    const meetings = await Meeting.findAll({
      where: {
        consultant_id: consultantId,
        scheduled_date: requestedDate,
        status: ['pending', 'confirmed']
      }
    });

    // Merge and process availability
    let availableSlots = [];
    
    if (dateOverrides.length > 0) {
      // Use date-specific availability
      availableSlots = dateOverrides.filter(slot => slot.is_available);
    } else {
      // Use weekly availability
      availableSlots = weeklySlots;
    }

    // Remove booked slots
    const finalSlots = availableSlots.map(slot => {
      const isBooked = meetings.some(meeting => 
        meeting.start_time === slot.start_time && 
        meeting.end_time === slot.end_time
      );
      
      return {
        startTime: slot.start_time,
        endTime: slot.end_time,
        available: !isBooked
      };
    });

    res.json({
      success: true,
      data: {
        date: requestedDate,
        available: finalSlots.some(slot => slot.available),
        slots: finalSlots
      }
    });

  } catch (error) {
    console.error('Get available slots error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available slots',
      error: error.message
    });
  }
};

// Get consultant's own availability
exports.getMyAvailability = async (req, res) => {
  try {
    const consultantId = req.user.id;

    const weeklyAvailability = await ConsultantAvailability.findAll({
      where: { consultant_id: consultantId },
      order: [['day_of_week', 'ASC'], ['start_time', 'ASC']]
    });

    const calendarAvailability = await CalendarAvailability.findAll({
      where: { 
        consultant_id: consultantId,
        date: { [Op.gte]: new Date() }
      },
      order: [['date', 'ASC']]
    });

    const blockedDates = await BlockedDate.findAll({
      where: { consultant_id: consultantId },
      order: [['start_date', 'ASC']]
    });

    // If no availability data exists, return empty arrays with a flag
    const hasData = weeklyAvailability.length > 0 || calendarAvailability.length > 0;

    res.json({
      success: true,
      data: {
        weeklyAvailability: weeklyAvailability || [],
        calendarAvailability: calendarAvailability || [],
        blockedDates: blockedDates || [],
        isInitialSetup: !hasData,
        message: !hasData ? 'No availability data found. Please set up your availability.' : undefined
      }
    });

  } catch (error) {
    console.error('Get my availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch availability',
      error: error.message
    });
  }
};

// Create availability entry
exports.createAvailability = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { type, data } = req.body;

    if (!type || !data) {
      return res.status(400).json({
        success: false,
        message: 'Type and data are required'
      });
    }

    let result;

    switch (type) {
      case 'weekly':
        result = await ConsultantAvailability.create({
          consultant_id: consultantId,
          day_of_week: data.dayOfWeek,
          start_time: data.startTime,
          end_time: data.endTime,
          is_available: data.isAvailable !== false
        });
        break;

      case 'calendar':
        result = await CalendarAvailability.create({
          consultant_id: consultantId,
          date: data.date,
          start_time: data.startTime,
          end_time: data.endTime,
          is_available: data.isAvailable !== false
        });
        break;

      case 'blocked':
        result = await BlockedDate.create({
          consultant_id: consultantId,
          start_date: data.startDate,
          end_date: data.endDate,
          reason: data.reason
        });
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid availability type'
        });
    }

    res.json({
      success: true,
      message: 'Availability created successfully',
      data: result
    });

  } catch (error) {
    console.error('Create availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create availability',
      error: error.message
    });
  }
};

// Update availability
exports.updateAvailability = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { type, id, data } = req.body;

    if (!type || !id || !data) {
      return res.status(400).json({
        success: false,
        message: 'Type, id, and data are required'
      });
    }

    let model;
    switch (type) {
      case 'weekly':
        model = ConsultantAvailability;
        break;
      case 'calendar':
        model = CalendarAvailability;
        break;
      case 'blocked':
        model = BlockedDate;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid availability type'
        });
    }

    const availability = await model.findOne({
      where: { id, consultant_id: consultantId }
    });

    if (!availability) {
      return res.status(404).json({
        success: false,
        message: 'Availability not found'
      });
    }

    await availability.update(data);

    res.json({
      success: true,
      message: 'Availability updated successfully',
      data: availability
    });

  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update availability',
      error: error.message
    });
  }
};

// Delete availability
exports.deleteAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const { type } = req.query;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'Type is required'
      });
    }

    let model;
    switch (type) {
      case 'weekly':
        model = ConsultantAvailability;
        break;
      case 'calendar':
        model = CalendarAvailability;
        break;
      case 'blocked':
        model = BlockedDate;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid availability type'
        });
    }

    const availability = await model.findOne({
      where: { id, consultant_id: consultantId }
    });

    if (!availability) {
      return res.status(404).json({
        success: false,
        message: 'Availability not found'
      });
    }

    await availability.destroy();

    res.json({
      success: true,
      message: 'Availability deleted successfully'
    });

  } catch (error) {
    console.error('Delete availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete availability',
      error: error.message
    });
  }
};

// Get weekly schedule
exports.getWeeklySchedule = async (req, res) => {
  try {
    const consultantId = req.user.id;

    const schedule = await ConsultantAvailability.findAll({
      where: { consultant_id: consultantId },
      order: [['day_of_week', 'ASC'], ['start_time', 'ASC']]
    });

    // Group by day
    const groupedSchedule = schedule.reduce((acc, slot) => {
      if (!acc[slot.day_of_week]) {
        acc[slot.day_of_week] = [];
      }
      acc[slot.day_of_week].push(slot);
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        schedule: groupedSchedule,
        raw: schedule
      }
    });

  } catch (error) {
    console.error('Get weekly schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly schedule',
      error: error.message
    });
  }
};

// Update weekly schedule
exports.updateWeeklySchedule = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { schedule } = req.body;

    if (!schedule || typeof schedule !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Schedule object is required'
      });
    }

    // Delete existing weekly availability
    await ConsultantAvailability.destroy({
      where: { consultant_id: consultantId }
    });

    // Create new schedule
    const scheduleEntries = [];
    
    for (const [dayOfWeek, slots] of Object.entries(schedule)) {
      for (const slot of slots) {
        scheduleEntries.push({
          consultant_id: consultantId,
          day_of_week: parseInt(dayOfWeek),
          start_time: slot.startTime,
          end_time: slot.endTime,
          is_available: slot.isAvailable !== false
        });
      }
    }

    await ConsultantAvailability.bulkCreate(scheduleEntries);

    res.json({
      success: true,
      message: 'Weekly schedule updated successfully'
    });

  } catch (error) {
    console.error('Update weekly schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update weekly schedule',
      error: error.message
    });
  }
};

// Bulk update schedule
exports.bulkUpdateSchedule = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { updates } = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: 'Updates must be an array'
      });
    }

    const results = [];

    for (const update of updates) {
      switch (update.action) {
        case 'create':
          const created = await ConsultantAvailability.create({
            consultant_id: consultantId,
            ...update.data
          });
          results.push({ action: 'created', data: created });
          break;

        case 'update':
          const updated = await ConsultantAvailability.update(
            update.data,
            { 
              where: { 
                id: update.id, 
                consultant_id: consultantId 
              }
            }
          );
          results.push({ action: 'updated', count: updated[0] });
          break;

        case 'delete':
          const deleted = await ConsultantAvailability.destroy({
            where: { 
              id: update.id, 
              consultant_id: consultantId 
            }
          });
          results.push({ action: 'deleted', count: deleted });
          break;
      }
    }

    res.json({
      success: true,
      message: 'Bulk update completed',
      data: { results }
    });

  } catch (error) {
    console.error('Bulk update schedule error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to bulk update schedule',
      error: error.message
    });
  }
};

// Get time off
exports.getTimeOff = async (req, res) => {
  try {
    const consultantId = req.user.id;

    const timeOff = await BlockedDate.findAll({
      where: { consultant_id: consultantId },
      order: [['start_date', 'DESC']]
    });

    res.json({
      success: true,
      data: timeOff
    });

  } catch (error) {
    console.error('Get time off error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch time off',
      error: error.message,
      userAction: 'Please add time off data if missing'
    });
  }
};

// Create time off
exports.createTimeOff = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { startDate, endDate, reason } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const timeOff = await BlockedDate.create({
      consultant_id: consultantId,
      start_date: startDate,
      end_date: endDate,
      reason
    });

    res.json({
      success: true,
      message: 'Time off created successfully',
      data: timeOff
    });

  } catch (error) {
    console.error('Create time off error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create time off',
      error: error.message
    });
  }
};

// Update time off
exports.updateTimeOff = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const { startDate, endDate, reason } = req.body;

    const timeOff = await BlockedDate.findOne({
      where: { id, consultant_id: consultantId }
    });

    if (!timeOff) {
      return res.status(404).json({
        success: false,
        message: 'Time off not found'
      });
    }

    const updateData = {};
    if (startDate !== undefined) updateData.start_date = startDate;
    if (endDate !== undefined) updateData.end_date = endDate;
    if (reason !== undefined) updateData.reason = reason;

    await timeOff.update(updateData);

    res.json({
      success: true,
      message: 'Time off updated successfully',
      data: timeOff
    });

  } catch (error) {
    console.error('Update time off error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update time off',
      error: error.message
    });
  }
};

// Delete time off
exports.deleteTimeOff = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;

    const timeOff = await BlockedDate.findOne({
      where: { id, consultant_id: consultantId }
    });

    if (!timeOff) {
      return res.status(404).json({
        success: false,
        message: 'Time off not found'
      });
    }

    await timeOff.destroy();

    res.json({
      success: true,
      message: 'Time off deleted successfully'
    });

  } catch (error) {
    console.error('Delete time off error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete time off',
      error: error.message
    });
  }
};

// Get my bookings (meetings)
exports.getMyBookings = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { status, startDate, endDate } = req.query;

    const where = { consultant_id: consultantId };
    
    if (status) {
      where.status = status;
    }
    
    if (startDate || endDate) {
      where.scheduled_date = {};
      if (startDate) where.scheduled_date[Op.gte] = new Date(startDate);
      if (endDate) where.scheduled_date[Op.lte] = new Date(endDate);
    }

    const meetings = await Meeting.findAll({
      where,
      include: [{
        model: User,
        as: 'organization',
        attributes: ['id', 'first_name', 'last_name', 'email'],
        required: false
      }],
      order: [['scheduled_date', 'ASC'], ['start_time', 'ASC']]
    });

    res.json({
      success: true,
      data: meetings || []
    });

  } catch (error) {
    console.error('Get my bookings error:', error);
    // Return empty array on error instead of 500
    res.json({
      success: true,
      data: [],
      message: 'No bookings found'
    });
  }
};

// Book a slot
exports.bookSlot = async (req, res) => {
  try {
    const organizationId = req.user.id;
    const { consultantId } = req.params;
    const { date, startTime, endTime, purpose, description } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'Date, start time, and end time are required'
      });
    }

    // Check if slot is available
    const isAvailable = await checkSlotAvailability(consultantId, date, startTime, endTime);
    
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected slot is not available'
      });
    }

    const meeting = await Meeting.create({
      consultant_id: consultantId,
      organization_id: organizationId,
      scheduled_date: date,
      start_time: startTime,
      end_time: endTime,
      title: purpose,
      description,
      status: 'pending',
      meeting_type: 'consultation'
    });

    res.json({
      success: true,
      message: 'Booking created successfully',
      data: meeting
    });

  } catch (error) {
    console.error('Book slot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book slot',
      error: error.message
    });
  }
};

// Confirm booking
exports.confirmBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;

    const meeting = await Meeting.findOne({
      where: { id, consultant_id: consultantId }
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (meeting.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending bookings can be confirmed'
      });
    }

    await meeting.update({ status: 'confirmed' });

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      data: meeting
    });

  } catch (error) {
    console.error('Confirm booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm booking',
      error: error.message
    });
  }
};

// Reschedule booking
exports.rescheduleBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { date, startTime, endTime } = req.body;

    const meeting = await Meeting.findOne({
      where: {
        id,
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ]
      }
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if new slot is available
    const isAvailable = await checkSlotAvailability(
      meeting.consultant_id, 
      date || meeting.scheduled_date, 
      startTime || meeting.start_time, 
      endTime || meeting.end_time,
      meeting.id // Exclude current meeting
    );
    
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected slot is not available'
      });
    }

    const updateData = {};
    if (date) updateData.scheduled_date = date;
    if (startTime) updateData.start_time = startTime;
    if (endTime) updateData.end_time = endTime;
    updateData.status = 'pending'; // Reset to pending after reschedule

    await meeting.update(updateData);

    res.json({
      success: true,
      message: 'Booking rescheduled successfully',
      data: meeting
    });

  } catch (error) {
    console.error('Reschedule booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reschedule booking',
      error: error.message
    });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;

    const meeting = await Meeting.findOne({
      where: {
        id,
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ]
      }
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    await meeting.update({ 
      status: 'cancelled',
      notes: reason || 'Cancelled by user'
    });

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};

// Get availability preferences
exports.getAvailabilityPreferences = async (req, res) => {
  try {
    const consultantId = req.user.id;

    const profile = await ConsultantProfile.findOne({
      where: { user_id: consultantId },
      attributes: ['availability_preferences', 'timezone', 'min_booking_notice', 'max_booking_advance']
    });

    // If no profile exists, return default values
    if (!profile) {
      return res.json({
        success: true,
        data: {
          availability_preferences: null,
          timezone: 'UTC',
          min_booking_notice: 24,
          max_booking_advance: 30
        }
      });
    }

    res.json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('Get availability preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch preferences',
      error: error.message
    });
  }
};

// Update availability preferences
exports.updateAvailabilityPreferences = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { preferences, timezone, minBookingNotice, maxBookingAdvance } = req.body;

    const profile = await ConsultantProfile.findOne({
      where: { user_id: consultantId }
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    const updateData = {};
    if (preferences !== undefined) updateData.availability_preferences = preferences;
    if (timezone !== undefined) updateData.timezone = timezone;
    if (minBookingNotice !== undefined) updateData.min_booking_notice = minBookingNotice;
    if (maxBookingAdvance !== undefined) updateData.max_booking_advance = maxBookingAdvance;

    await profile.update(updateData);

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: profile
    });

  } catch (error) {
    console.error('Update availability preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update preferences',
      error: error.message
    });
  }
};

// Get calendar sync status
exports.getCalendarSyncStatus = async (req, res) => {
  try {
    const consultantId = req.user.id;

    // This would integrate with calendar services
    // For now, return mock status
    res.json({
      success: true,
      data: {
        enabled: false,
        provider: null,
        lastSync: null
      }
    });

  } catch (error) {
    console.error('Get calendar sync status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch calendar sync status',
      error: error.message
    });
  }
};

// Enable calendar sync
exports.enableCalendarSync = async (req, res) => {
  // This would integrate with calendar services (Google, Outlook, etc.)
  res.status(501).json({ 
    success: false, 
    message: 'Calendar sync not yet implemented' 
  });
};

// Disable calendar sync
exports.disableCalendarSync = async (req, res) => {
  // This would integrate with calendar services
  res.status(501).json({ 
    success: false, 
    message: 'Calendar sync not yet implemented' 
  });
};

// Get booking analytics
exports.getBookingAnalytics = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { startDate, endDate } = req.query;

    const where = { consultant_id: consultantId };
    
    if (startDate || endDate) {
      where.scheduled_date = {};
      if (startDate) where.scheduled_date[Op.gte] = new Date(startDate);
      if (endDate) where.scheduled_date[Op.lte] = new Date(endDate);
    }

    const meetings = await Meeting.findAll({ where });

    const analytics = {
      total: meetings.length,
      confirmed: meetings.filter(m => m.status === 'confirmed').length,
      pending: meetings.filter(m => m.status === 'pending').length,
      cancelled: meetings.filter(m => m.status === 'cancelled').length,
      completed: meetings.filter(m => m.status === 'completed').length,
      byMonth: {},
      byDayOfWeek: Array(7).fill(0),
      averageBookingDuration: 0
    };

    // Calculate additional analytics
    let totalDuration = 0;
    meetings.forEach(meeting => {
      // By month
      const month = meeting.scheduled_date.toISOString().slice(0, 7);
      analytics.byMonth[month] = (analytics.byMonth[month] || 0) + 1;

      // By day of week
      const dayOfWeek = meeting.scheduled_date.getDay();
      analytics.byDayOfWeek[dayOfWeek]++;

      // Duration calculation
      const start = new Date(`1970-01-01T${meeting.start_time}`);
      const end = new Date(`1970-01-01T${meeting.end_time}`);
      totalDuration += (end - start) / (1000 * 60); // Duration in minutes
    });

    if (meetings.length > 0) {
      analytics.averageBookingDuration = Math.round(totalDuration / meetings.length);
    }

    res.json({
      success: true,
      data: analytics
    });

  } catch (error) {
    console.error('Get booking analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking analytics',
      error: error.message
    });
  }
};

// Helper function to check slot availability
async function checkSlotAvailability(consultantId, date, startTime, endTime, excludeMeetingId = null) {
  const requestedDate = new Date(date);
  const dayOfWeek = requestedDate.getDay();

  // Check if date is blocked
  const isBlocked = await BlockedDate.findOne({
    where: {
      consultant_id: consultantId,
      start_date: { [Op.lte]: requestedDate },
      end_date: { [Op.gte]: requestedDate }
    }
  });

  if (isBlocked) return false;

  // Check calendar availability overrides
  const calendarOverride = await CalendarAvailability.findOne({
    where: {
      consultant_id: consultantId,
      date: requestedDate,
      start_time: { [Op.lte]: startTime },
      end_time: { [Op.gte]: endTime }
    }
  });

  if (calendarOverride) {
    if (!calendarOverride.is_available) return false;
  } else {
    // Check weekly availability
    const weeklySlot = await ConsultantAvailability.findOne({
      where: {
        consultant_id: consultantId,
        day_of_week: dayOfWeek,
        start_time: { [Op.lte]: startTime },
        end_time: { [Op.gte]: endTime },
        is_available: true
      }
    });

    if (!weeklySlot) return false;
  }

  // Check for conflicting meetings
  const whereClause = {
    consultant_id: consultantId,
    scheduled_date: requestedDate,
    status: ['pending', 'confirmed'],
    [Op.or]: [
      {
        start_time: { [Op.lt]: endTime },
        end_time: { [Op.gt]: startTime }
      }
    ]
  };

  if (excludeMeetingId) {
    whereClause.id = { [Op.ne]: excludeMeetingId };
  }

  const conflictingMeeting = await Meeting.findOne({ where: whereClause });

  return !conflictingMeeting;
}
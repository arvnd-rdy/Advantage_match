const { Meeting, Contract, ConsultingRequest, User } = require('../models');
const { Op } = require('sequelize');

// Create meeting
exports.createMeeting = async (req, res) => {
  try {
    const {
      consultantId,
      organizationId,
      contractId,
      consultingRequestId,
      title,
      description,
      meetingType,
      scheduledDate,
      scheduledTime,
      duration,
      timezone,
      location,
      meetingUrl,
      agenda,
      notes
    } = req.body;

    const userId = req.user.id;

    if (!consultantId || !organizationId || !title || !scheduledDate || !scheduledTime) {
      return res.status(400).json({
        success: false,
        message: 'Consultant ID, organization ID, title, scheduled date, and time are required'
      });
    }

    // Verify participants exist
    const consultant = await User.findOne({
      where: { id: consultantId, role: 'consultant', is_active: true }
    });
    
    const organization = await User.findOne({
      where: { id: organizationId, role: 'organization', is_active: true }
    });

    if (!consultant || !organization) {
      return res.status(404).json({
        success: false,
        message: 'Consultant or organization not found'
      });
    }

    // Check authorization
    if (userId !== consultantId && userId !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to create meeting for these participants'
      });
    }

    // Verify contract if provided
    if (contractId) {
      const contract = await Contract.findOne({
        where: {
          id: contractId,
          consultant_id: consultantId,
          organization_id: organizationId
        }
      });

      if (!contract) {
        return res.status(404).json({
          success: false,
          message: 'Contract not found or doesn\'t match participants'
        });
      }
    }

    // Verify consulting request if provided
    if (consultingRequestId) {
      const request = await ConsultingRequest.findOne({
        where: {
          id: consultingRequestId,
          organization_id: organizationId
        }
      });

      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Consulting request not found or doesn\'t belong to organization'
        });
      }
    }

    const meeting = await Meeting.create({
      consultant_id: consultantId,
      organization_id: organizationId,
      contract_id: contractId,
      consulting_request_id: consultingRequestId,
      title,
      description,
      meeting_type: meetingType || 'consultation',
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      duration: duration || 60,
      timezone: timezone || 'UTC',
      location,
      meeting_url: meetingUrl,
      agenda: JSON.stringify(agenda),
      notes,
      status: 'scheduled',
      created_by: userId
    });

    res.status(201).json({
      success: true,
      message: 'Meeting created successfully',
      data: { meeting }
    });

  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create meeting',
      error: error.message
    });
  }
};

// Get meeting by ID
exports.getMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const meeting = await Meeting.findByPk(id, {
      include: [
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'email', 'profile_image']
        },
        {
          model: User,
          as: 'organization',
          attributes: ['id', 'first_name', 'last_name', 'email', 'profile_image']
        },
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title', 'contract_number']
        },
        {
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: ['id', 'title', 'description']
        }
      ]
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this meeting'
      });
    }

    res.json({
      success: true,
      data: { meeting }
    });

  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meeting',
      error: error.message
    });
  }
};

// Get user's meetings
exports.getUserMeetings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { 
      status, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 20, 
      sortBy = 'scheduled_date', 
      sortOrder = 'ASC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = {};

    // Set filter based on user role
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    // Apply filters
    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.scheduled_date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      whereClause.scheduled_date = { [Op.gte]: startDate };
    } else if (endDate) {
      whereClause.scheduled_date = { [Op.lte]: endDate };
    }

    const { count, rows } = await Meeting.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: userRole === 'consultant' ? 'organization' : 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        },
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        meetings: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user meetings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meetings',
      error: error.message
    });
  }
};

// Update meeting
exports.updateMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this meeting'
      });
    }

    // Can't update completed or cancelled meetings
    if (['completed', 'cancelled'].includes(meeting.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed or cancelled meetings'
      });
    }

    // Parse agenda if provided
    if (updateData.agenda && typeof updateData.agenda === 'object') {
      updateData.agenda = JSON.stringify(updateData.agenda);
    }

    await meeting.update(updateData);

    res.json({
      success: true,
      message: 'Meeting updated successfully',
      data: { meeting }
    });

  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update meeting',
      error: error.message
    });
  }
};

// Cancel meeting
exports.cancelMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this meeting'
      });
    }

    if (meeting.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Can only cancel scheduled meetings'
      });
    }

    await meeting.update({
      status: 'cancelled',
      cancelled_at: new Date(),
      cancelled_by: userId,
      cancellation_reason: reason
    });

    res.json({
      success: true,
      message: 'Meeting cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel meeting',
      error: error.message
    });
  }
};

// Start meeting
exports.startMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to start this meeting'
      });
    }

    if (meeting.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Can only start scheduled meetings'
      });
    }

    await meeting.update({
      status: 'in_progress',
      started_at: new Date(),
      started_by: userId
    });

    res.json({
      success: true,
      message: 'Meeting started successfully'
    });

  } catch (error) {
    console.error('Start meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start meeting',
      error: error.message
    });
  }
};

// End meeting
exports.endMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { notes, actionItems } = req.body;

    const meeting = await Meeting.findByPk(id);
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to end this meeting'
      });
    }

    if (meeting.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Can only end meetings that are in progress'
      });
    }

    const updateData = {
      status: 'completed',
      ended_at: new Date(),
      ended_by: userId
    };

    if (notes) updateData.meeting_notes = notes;
    if (actionItems) updateData.action_items = JSON.stringify(actionItems);

    // Calculate actual duration
    if (meeting.started_at) {
      const actualDuration = Math.round((new Date() - new Date(meeting.started_at)) / (1000 * 60));
      updateData.actual_duration = actualDuration;
    }

    await meeting.update(updateData);

    res.json({
      success: true,
      message: 'Meeting ended successfully'
    });

  } catch (error) {
    console.error('End meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to end meeting',
      error: error.message
    });
  }
};

// Reschedule meeting
exports.rescheduleMeeting = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { scheduledDate, scheduledTime, reason } = req.body;

    if (!scheduledDate || !scheduledTime) {
      return res.status(400).json({
        success: false,
        message: 'New scheduled date and time are required'
      });
    }

    const meeting = await Meeting.findByPk(id);
    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found'
      });
    }

    // Check authorization
    if (meeting.consultant_id !== userId && meeting.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to reschedule this meeting'
      });
    }

    if (meeting.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Can only reschedule scheduled meetings'
      });
    }

    await meeting.update({
      scheduled_date: scheduledDate,
      scheduled_time: scheduledTime,
      rescheduled_at: new Date(),
      rescheduled_by: userId,
      reschedule_reason: reason
    });

    res.json({
      success: true,
      message: 'Meeting rescheduled successfully'
    });

  } catch (error) {
    console.error('Reschedule meeting error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reschedule meeting',
      error: error.message
    });
  }
};

// Get meeting statistics
exports.getMeetingStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const whereClause = {};
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    const totalMeetings = await Meeting.count({ where: whereClause });

    const completedMeetings = await Meeting.count({
      where: { ...whereClause, status: 'completed' }
    });

    const scheduledMeetings = await Meeting.count({
      where: { ...whereClause, status: 'scheduled' }
    });

    const cancelledMeetings = await Meeting.count({
      where: { ...whereClause, status: 'cancelled' }
    });

    // Calculate average meeting duration for completed meetings
    const avgDuration = await Meeting.findOne({
      attributes: [
        [Meeting.sequelize.fn('AVG', Meeting.sequelize.col('actual_duration')), 'avgDuration']
      ],
      where: { ...whereClause, status: 'completed', actual_duration: { [Op.ne]: null } },
      raw: true
    });

    res.json({
      success: true,
      data: {
        totalMeetings,
        completedMeetings,
        scheduledMeetings,
        cancelledMeetings,
        averageDuration: parseFloat(avgDuration?.avgDuration || 0)
      }
    });

  } catch (error) {
    console.error('Get meeting stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch meeting statistics',
      error: error.message
    });
  }
};
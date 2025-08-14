const { TimeLog, Contract, User, Invoice } = require('../models');
const { Op } = require('sequelize');

// Create time log entry
exports.createTimeLog = async (req, res) => {
  try {
    const {
      contractId,
      date,
      startTime,
      endTime,
      hours,
      description,
      taskType,
      hourlyRate,
      billable,
      invoiceId
    } = req.body;

    const consultantId = req.user.id;

    if (!contractId || !date || !description) {
      return res.status(400).json({
        success: false,
        message: 'Contract ID, date, and description are required'
      });
    }

    // Verify contract exists and user is consultant
    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    if (contract.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to log time for this contract'
      });
    }

    if (contract.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Can only log time for active contracts'
      });
    }

    // Calculate hours if not provided but start/end times are
    let calculatedHours = hours;
    if (!calculatedHours && startTime && endTime) {
      const start = new Date(`${date}T${startTime}`);
      const end = new Date(`${date}T${endTime}`);
      calculatedHours = (end - start) / (1000 * 60 * 60); // Convert to hours
    }

    if (!calculatedHours || calculatedHours <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid hours or start/end times are required'
      });
    }

    // Use contract hourly rate if not specified
    const rate = hourlyRate || contract.hourly_rate || 0;
    const amount = calculatedHours * rate;

    const timeLog = await TimeLog.create({
      contract_id: contractId,
      consultant_id: consultantId,
      organization_id: contract.organization_id,
      invoice_id: invoiceId,
      date,
      start_time: startTime,
      end_time: endTime,
      hours: calculatedHours,
      description,
      task_type: taskType || 'general',
      hourly_rate: rate,
      amount,
      is_billable: billable !== false, // Default to true
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Time log created successfully',
      data: { timeLog }
    });

  } catch (error) {
    console.error('Create time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create time log',
      error: error.message
    });
  }
};

// Get time log by ID
exports.getTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const timeLog = await TimeLog.findByPk(id, {
      include: [
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title', 'contract_number']
        },
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name']
        },
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'status']
        }
      ]
    });

    if (!timeLog) {
      return res.status(404).json({
        success: false,
        message: 'Time log not found'
      });
    }

    // Check authorization
    if (timeLog.consultant_id !== userId && timeLog.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this time log'
      });
    }

    res.json({
      success: true,
      data: { timeLog }
    });

  } catch (error) {
    console.error('Get time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch time log',
      error: error.message
    });
  }
};

// Get time logs for user
exports.getUserTimeLogs = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { 
      contractId, 
      startDate, 
      endDate, 
      status, 
      billable,
      page = 1, 
      limit = 20, 
      sortBy = 'date', 
      sortOrder = 'DESC' 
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
    if (contractId) {
      whereClause.contract_id = contractId;
    }

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [startDate, endDate]
      };
    } else if (startDate) {
      whereClause.date = { [Op.gte]: startDate };
    } else if (endDate) {
      whereClause.date = { [Op.lte]: endDate };
    }

    if (status) {
      whereClause.status = status;
    }

    if (billable !== undefined) {
      whereClause.is_billable = billable === 'true';
    }

    const { count, rows } = await TimeLog.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title', 'contract_number']
        },
        {
          model: User,
          as: userRole === 'consultant' ? 'organization' : 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        timeLogs: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user time logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch time logs',
      error: error.message
    });
  }
};

// Update time log
exports.updateTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const updateData = req.body;

    const timeLog = await TimeLog.findByPk(id);
    if (!timeLog) {
      return res.status(404).json({
        success: false,
        message: 'Time log not found'
      });
    }

    // Only consultant can update their time logs
    if (timeLog.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this time log'
      });
    }

    // Can't update invoiced time logs
    if (timeLog.invoice_id && timeLog.status === 'invoiced') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update time logs that have been invoiced'
      });
    }

    // Recalculate hours and amount if needed
    if (updateData.hours || updateData.startTime || updateData.endTime || updateData.hourlyRate) {
      let newHours = updateData.hours || timeLog.hours;
      
      // Recalculate hours from start/end times if provided
      if (updateData.startTime && updateData.endTime) {
        const date = updateData.date || timeLog.date;
        const start = new Date(`${date}T${updateData.startTime}`);
        const end = new Date(`${date}T${updateData.endTime}`);
        newHours = (end - start) / (1000 * 60 * 60);
      }

      const newRate = updateData.hourlyRate || timeLog.hourly_rate;
      updateData.hours = newHours;
      updateData.amount = newHours * newRate;
    }

    await timeLog.update(updateData);

    res.json({
      success: true,
      message: 'Time log updated successfully',
      data: { timeLog }
    });

  } catch (error) {
    console.error('Update time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update time log',
      error: error.message
    });
  }
};

// Delete time log
exports.deleteTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;

    const timeLog = await TimeLog.findByPk(id);
    if (!timeLog) {
      return res.status(404).json({
        success: false,
        message: 'Time log not found'
      });
    }

    // Only consultant can delete their time logs
    if (timeLog.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this time log'
      });
    }

    // Can't delete invoiced time logs
    if (timeLog.invoice_id && timeLog.status === 'invoiced') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete time logs that have been invoiced'
      });
    }

    await timeLog.destroy();

    res.json({
      success: true,
      message: 'Time log deleted successfully'
    });

  } catch (error) {
    console.error('Delete time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete time log',
      error: error.message
    });
  }
};

// Approve time log (for organization)
exports.approveTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { notes } = req.body;

    const timeLog = await TimeLog.findByPk(id);
    if (!timeLog) {
      return res.status(404).json({
        success: false,
        message: 'Time log not found'
      });
    }

    // Only organization can approve time logs
    if (timeLog.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to approve this time log'
      });
    }

    if (timeLog.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only approve pending time logs'
      });
    }

    await timeLog.update({
      status: 'approved',
      approved_at: new Date(),
      approval_notes: notes
    });

    res.json({
      success: true,
      message: 'Time log approved successfully'
    });

  } catch (error) {
    console.error('Approve time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve time log',
      error: error.message
    });
  }
};

// Reject time log (for organization)
exports.rejectTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { reason } = req.body;

    const timeLog = await TimeLog.findByPk(id);
    if (!timeLog) {
      return res.status(404).json({
        success: false,
        message: 'Time log not found'
      });
    }

    // Only organization can reject time logs
    if (timeLog.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to reject this time log'
      });
    }

    if (timeLog.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only reject pending time logs'
      });
    }

    await timeLog.update({
      status: 'rejected',
      rejected_at: new Date(),
      rejection_reason: reason
    });

    res.json({
      success: true,
      message: 'Time log rejected successfully'
    });

  } catch (error) {
    console.error('Reject time log error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject time log',
      error: error.message
    });
  }
};

// Get time tracking summary
exports.getTimeTrackingSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { contractId, startDate, endDate } = req.query;

    const whereClause = {};
    
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    if (contractId) {
      whereClause.contract_id = contractId;
    }

    if (startDate && endDate) {
      whereClause.date = { [Op.between]: [startDate, endDate] };
    }

    const totalHours = await TimeLog.sum('hours', { 
      where: { ...whereClause, status: { [Op.in]: ['approved', 'invoiced'] } }
    });

    const billableHours = await TimeLog.sum('hours', { 
      where: { ...whereClause, is_billable: true, status: { [Op.in]: ['approved', 'invoiced'] } }
    });

    const totalAmount = await TimeLog.sum('amount', { 
      where: { ...whereClause, is_billable: true, status: { [Op.in]: ['approved', 'invoiced'] } }
    });

    const pendingHours = await TimeLog.sum('hours', { 
      where: { ...whereClause, status: 'pending' }
    });

    const invoicedHours = await TimeLog.sum('hours', { 
      where: { ...whereClause, status: 'invoiced' }
    });

    res.json({
      success: true,
      data: {
        totalHours: totalHours || 0,
        billableHours: billableHours || 0,
        nonBillableHours: (totalHours || 0) - (billableHours || 0),
        totalAmount: totalAmount || 0,
        pendingHours: pendingHours || 0,
        invoicedHours: invoicedHours || 0
      }
    });

  } catch (error) {
    console.error('Get time tracking summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch time tracking summary',
      error: error.message
    });
  }
};
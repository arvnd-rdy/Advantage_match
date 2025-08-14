const { ProjectMilestone, Contract, User, Invoice } = require('../models');
const { Op } = require('sequelize');

// Create milestone
exports.createMilestone = async (req, res) => {
  try {
    const {
      contractId,
      title,
      description,
      dueDate,
      amount,
      deliverables,
      acceptanceCriteria,
      priority
    } = req.body;

    const userId = req.user.id;

    if (!contractId || !title || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Contract ID, title, and due date are required'
      });
    }

    // Verify contract exists
    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization - both consultant and organization can create milestones
    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to create milestones for this contract'
      });
    }

    if (contract.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Can only create milestones for active contracts'
      });
    }

    const milestone = await ProjectMilestone.create({
      contract_id: contractId,
      consultant_id: contract.consultant_id,
      organization_id: contract.organization_id,
      title,
      description,
      due_date: dueDate,
      amount: amount || 0,
      deliverables: JSON.stringify(deliverables),
      acceptance_criteria: JSON.stringify(acceptanceCriteria),
      priority: priority || 'medium',
      status: 'pending',
      created_by: userId
    });

    res.status(201).json({
      success: true,
      message: 'Milestone created successfully',
      data: { milestone }
    });

  } catch (error) {
    console.error('Create milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create milestone',
      error: error.message
    });
  }
};

// Get milestone by ID
exports.getMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const milestone = await ProjectMilestone.findByPk(id, {
      include: [
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title', 'contract_number']
        },
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        },
        {
          model: User,
          as: 'organization',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        },
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'status', 'total_amount']
        }
      ]
    });

    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Check authorization
    if (milestone.consultant_id !== userId && milestone.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this milestone'
      });
    }

    res.json({
      success: true,
      data: { milestone }
    });

  } catch (error) {
    console.error('Get milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch milestone',
      error: error.message
    });
  }
};

// Get contract milestones
exports.getContractMilestones = async (req, res) => {
  try {
    const { contractId } = req.params;
    const userId = req.user.id;
    const { status, page = 1, limit = 20, sortBy = 'due_date', sortOrder = 'ASC' } = req.query;

    // Verify contract exists and user has access
    const contract = await Contract.findByPk(contractId);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view milestones for this contract'
      });
    }

    const offset = (page - 1) * limit;
    const whereClause = { contract_id: contractId };

    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await ProjectMilestone.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'status']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        milestones: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get contract milestones error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contract milestones',
      error: error.message
    });
  }
};

// Get user's milestones
exports.getUserMilestones = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { status, priority, overdue, page = 1, limit = 20, sortBy = 'due_date', sortOrder = 'ASC' } = req.query;
    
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

    if (priority) {
      whereClause.priority = priority;
    }

    if (overdue === 'true') {
      whereClause.due_date = { [Op.lt]: new Date() };
      whereClause.status = { [Op.in]: ['pending', 'in_progress'] };
    }

    const { count, rows } = await ProjectMilestone.findAndCountAll({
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
        milestones: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user milestones error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch milestones',
      error: error.message
    });
  }
};

// Update milestone
exports.updateMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Check authorization
    if (milestone.consultant_id !== userId && milestone.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this milestone'
      });
    }

    // Can't update completed milestones
    if (milestone.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed milestones'
      });
    }

    // Parse JSON fields
    if (updateData.deliverables && typeof updateData.deliverables === 'object') {
      updateData.deliverables = JSON.stringify(updateData.deliverables);
    }
    
    if (updateData.acceptanceCriteria && typeof updateData.acceptanceCriteria === 'object') {
      updateData.acceptance_criteria = JSON.stringify(updateData.acceptanceCriteria);
      delete updateData.acceptanceCriteria;
    }

    await milestone.update(updateData);

    res.json({
      success: true,
      message: 'Milestone updated successfully',
      data: { milestone }
    });

  } catch (error) {
    console.error('Update milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update milestone',
      error: error.message
    });
  }
};

// Start milestone work
exports.startMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const { notes } = req.body;

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Only consultant can start milestones
    if (milestone.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can start milestone work'
      });
    }

    if (milestone.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Can only start pending milestones'
      });
    }

    await milestone.update({
      status: 'in_progress',
      started_at: new Date(),
      progress_notes: notes
    });

    res.json({
      success: true,
      message: 'Milestone work started successfully'
    });

  } catch (error) {
    console.error('Start milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to start milestone',
      error: error.message
    });
  }
};

// Submit milestone for review
exports.submitMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const { deliveryNotes, attachments } = req.body;

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Only consultant can submit milestones
    if (milestone.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can submit milestones'
      });
    }

    if (milestone.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Can only submit milestones that are in progress'
      });
    }

    const updateData = {
      status: 'submitted',
      submitted_at: new Date(),
      delivery_notes: deliveryNotes
    };

    if (attachments) {
      updateData.attachments = JSON.stringify(attachments);
    }

    await milestone.update(updateData);

    res.json({
      success: true,
      message: 'Milestone submitted for review successfully'
    });

  } catch (error) {
    console.error('Submit milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit milestone',
      error: error.message
    });
  }
};

// Approve milestone
exports.approveMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { feedback } = req.body;

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Only organization can approve milestones
    if (milestone.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Only organization can approve milestones'
      });
    }

    if (milestone.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only approve submitted milestones'
      });
    }

    await milestone.update({
      status: 'completed',
      completed_at: new Date(),
      approval_feedback: feedback
    });

    res.json({
      success: true,
      message: 'Milestone approved successfully'
    });

  } catch (error) {
    console.error('Approve milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve milestone',
      error: error.message
    });
  }
};

// Request revision
exports.requestRevision = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { feedback, requiredChanges } = req.body;

    if (!feedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback is required for revision requests'
      });
    }

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Only organization can request revisions
    if (milestone.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Only organization can request revisions'
      });
    }

    if (milestone.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only request revisions for submitted milestones'
      });
    }

    await milestone.update({
      status: 'revision_requested',
      revision_requested_at: new Date(),
      revision_feedback: feedback,
      required_changes: JSON.stringify(requiredChanges)
    });

    res.json({
      success: true,
      message: 'Revision requested successfully'
    });

  } catch (error) {
    console.error('Request revision error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to request revision',
      error: error.message
    });
  }
};

// Delete milestone
exports.deleteMilestone = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const milestone = await ProjectMilestone.findByPk(id);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    // Check authorization
    if (milestone.consultant_id !== userId && milestone.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this milestone'
      });
    }

    // Can't delete completed milestones or those with invoices
    if (milestone.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete completed milestones'
      });
    }

    if (milestone.invoice_id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete milestones that have been invoiced'
      });
    }

    await milestone.destroy();

    res.json({
      success: true,
      message: 'Milestone deleted successfully'
    });

  } catch (error) {
    console.error('Delete milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete milestone',
      error: error.message
    });
  }
};

// Get milestone statistics
exports.getMilestoneStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const whereClause = {};
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    const totalMilestones = await ProjectMilestone.count({ where: whereClause });

    const completedMilestones = await ProjectMilestone.count({
      where: { ...whereClause, status: 'completed' }
    });

    const pendingMilestones = await ProjectMilestone.count({
      where: { ...whereClause, status: 'pending' }
    });

    const inProgressMilestones = await ProjectMilestone.count({
      where: { ...whereClause, status: 'in_progress' }
    });

    const overdueMilestones = await ProjectMilestone.count({
      where: {
        ...whereClause,
        status: { [Op.in]: ['pending', 'in_progress'] },
        due_date: { [Op.lt]: new Date() }
      }
    });

    const totalValue = await ProjectMilestone.sum('amount', {
      where: { ...whereClause, status: 'completed' }
    });

    res.json({
      success: true,
      data: {
        totalMilestones,
        completedMilestones,
        pendingMilestones,
        inProgressMilestones,
        overdueMilestones,
        totalValue: totalValue || 0,
        completionRate: totalMilestones > 0 ? ((completedMilestones / totalMilestones) * 100).toFixed(2) : 0
      }
    });

  } catch (error) {
    console.error('Get milestone stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch milestone statistics',
      error: error.message
    });
  }
};
const { Proposal, ConsultingRequest, User, ConsultantProfile, Contract } = require('../models');
const { Op } = require('sequelize');

// Create proposal
exports.createProposal = async (req, res) => {
  try {
    const {
      consultingRequestId,
      organizationId,
      title,
      description,
      proposedAmount,
      currency,
      timeline,
      deliverables,
      milestones,
      terms,
      coverLetter
    } = req.body;

    const consultantId = req.user.id;

    if (!consultingRequestId || !title || !description || !proposedAmount) {
      return res.status(400).json({
        success: false,
        message: 'Consulting request ID, title, description, and proposed amount are required'
      });
    }

    // Verify consulting request exists
    const consultingRequest = await ConsultingRequest.findByPk(consultingRequestId);
    if (!consultingRequest) {
      return res.status(404).json({
        success: false,
        message: 'Consulting request not found'
      });
    }

    if (consultingRequest.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Cannot submit proposal for closed request'
      });
    }

    // Check if consultant already submitted proposal for this request
    const existingProposal = await Proposal.findOne({
      where: {
        consulting_request_id: consultingRequestId,
        consultant_id: consultantId
      }
    });

    if (existingProposal) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a proposal for this request'
      });
    }

    const proposal = await Proposal.create({
      consulting_request_id: consultingRequestId,
      consultant_id: consultantId,
      organization_id: organizationId || consultingRequest.organization_id,
      title,
      description,
      proposed_amount: parseFloat(proposedAmount),
      currency: currency || 'USD',
      timeline,
      deliverables: JSON.stringify(deliverables),
      milestones: JSON.stringify(milestones),
      terms,
      cover_letter: coverLetter,
      status: 'submitted',
      submitted_at: new Date()
    });

    res.status(201).json({
      success: true,
      message: 'Proposal submitted successfully',
      data: { proposal }
    });

  } catch (error) {
    console.error('Create proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create proposal',
      error: error.message
    });
  }
};

// Get proposal by ID
exports.getProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const proposal = await Proposal.findByPk(id, {
      include: [
        {
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: ['id', 'title', 'description', 'budget_min', 'budget_max']
        },
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image'],
          include: [
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['bio', 'expertise_areas', 'years_experience', 'hourly_rate']
            }
          ]
        },
        {
          model: User,
          as: 'organization',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
        },
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'status', 'created_at']
        }
      ]
    });

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Check authorization
    if (proposal.consultant_id !== userId && proposal.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this proposal'
      });
    }

    res.json({
      success: true,
      data: { proposal }
    });

  } catch (error) {
    console.error('Get proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch proposal',
      error: error.message
    });
  }
};

// Get consultant's proposals
exports.getConsultantProposals = async (req, res) => {
  try {
    const consultantId = req.user.id;
    const { status, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { consultant_id: consultantId };
    
    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Proposal.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: ['id', 'title', 'budget_min', 'budget_max']
        },
        {
          model: User,
          as: 'organization',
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
        proposals: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get consultant proposals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant proposals',
      error: error.message
    });
  }
};

// Get organization's received proposals
exports.getOrganizationProposals = async (req, res) => {
  try {
    const organizationId = req.user.id;
    const { requestId, status, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = { organization_id: organizationId };
    
    if (requestId) {
      whereClause.consulting_request_id = requestId;
    }
    
    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Proposal.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: ['id', 'title', 'budget_min', 'budget_max']
        },
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image'],
          include: [
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: ['bio', 'expertise_areas', 'years_experience', 'hourly_rate']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        proposals: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get organization proposals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization proposals',
      error: error.message
    });
  }
};

// Update proposal
exports.updateProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const updateData = req.body;

    const proposal = await Proposal.findByPk(id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Only consultant can update their proposals
    if (proposal.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this proposal'
      });
    }

    // Can only update submitted or draft proposals
    if (!['submitted', 'draft'].includes(proposal.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot update proposal in current status'
      });
    }

    // Parse JSON fields
    if (updateData.deliverables && typeof updateData.deliverables === 'object') {
      updateData.deliverables = JSON.stringify(updateData.deliverables);
    }
    
    if (updateData.milestones && typeof updateData.milestones === 'object') {
      updateData.milestones = JSON.stringify(updateData.milestones);
    }

    // Convert amount to float
    if (updateData.proposedAmount) {
      updateData.proposed_amount = parseFloat(updateData.proposedAmount);
      delete updateData.proposedAmount;
    }

    await proposal.update(updateData);

    res.json({
      success: true,
      message: 'Proposal updated successfully',
      data: { proposal }
    });

  } catch (error) {
    console.error('Update proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update proposal',
      error: error.message
    });
  }
};

// Accept proposal
exports.acceptProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { message } = req.body;

    const proposal = await Proposal.findByPk(id, {
      include: [
        {
          model: ConsultingRequest,
          as: 'consultingRequest'
        }
      ]
    });

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Only organization can accept proposals
    if (proposal.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to accept this proposal'
      });
    }

    if (proposal.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only accept submitted proposals'
      });
    }

    await proposal.update({
      status: 'accepted',
      accepted_at: new Date(),
      response_message: message
    });

    // Reject other proposals for the same request
    await Proposal.update(
      { 
        status: 'rejected',
        rejected_at: new Date(),
        response_message: 'Another proposal was selected'
      },
      {
        where: {
          consulting_request_id: proposal.consulting_request_id,
          id: { [Op.ne]: id },
          status: 'submitted'
        }
      }
    );

    // Close the consulting request
    if (proposal.consultingRequest) {
      await proposal.consultingRequest.update({ status: 'closed' });
    }

    res.json({
      success: true,
      message: 'Proposal accepted successfully'
    });

  } catch (error) {
    console.error('Accept proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept proposal',
      error: error.message
    });
  }
};

// Reject proposal
exports.rejectProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const organizationId = req.user.id;
    const { message } = req.body;

    const proposal = await Proposal.findByPk(id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Only organization can reject proposals
    if (proposal.organization_id !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to reject this proposal'
      });
    }

    if (proposal.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only reject submitted proposals'
      });
    }

    await proposal.update({
      status: 'rejected',
      rejected_at: new Date(),
      response_message: message
    });

    res.json({
      success: true,
      message: 'Proposal rejected successfully'
    });

  } catch (error) {
    console.error('Reject proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject proposal',
      error: error.message
    });
  }
};

// Withdraw proposal
exports.withdrawProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const consultantId = req.user.id;
    const { reason } = req.body;

    const proposal = await Proposal.findByPk(id);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    // Only consultant can withdraw their proposals
    if (proposal.consultant_id !== consultantId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to withdraw this proposal'
      });
    }

    if (proposal.status !== 'submitted') {
      return res.status(400).json({
        success: false,
        message: 'Can only withdraw submitted proposals'
      });
    }

    await proposal.update({
      status: 'withdrawn',
      withdrawn_at: new Date(),
      withdrawal_reason: reason
    });

    res.json({
      success: true,
      message: 'Proposal withdrawn successfully'
    });

  } catch (error) {
    console.error('Withdraw proposal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to withdraw proposal',
      error: error.message
    });
  }
};

// Get proposal statistics
exports.getProposalStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let whereClause = {};
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    const totalProposals = await Proposal.count({ where: whereClause });

    const acceptedProposals = await Proposal.count({
      where: { ...whereClause, status: 'accepted' }
    });

    const rejectedProposals = await Proposal.count({
      where: { ...whereClause, status: 'rejected' }
    });

    const pendingProposals = await Proposal.count({
      where: { ...whereClause, status: 'submitted' }
    });

    const stats = {
      totalProposals,
      acceptedProposals,
      rejectedProposals,
      pendingProposals
    };

    if (userRole === 'consultant') {
      stats.successRate = totalProposals > 0 ? ((acceptedProposals / totalProposals) * 100).toFixed(2) : 0;
      
      const avgAmount = await Proposal.findOne({
        attributes: [
          [Proposal.sequelize.fn('AVG', Proposal.sequelize.col('proposed_amount')), 'avgAmount']
        ],
        where: { ...whereClause, status: 'accepted' },
        raw: true
      });
      
      stats.averageProposalAmount = parseFloat(avgAmount?.avgAmount || 0);
    }

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get proposal stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch proposal statistics',
      error: error.message
    });
  }
};
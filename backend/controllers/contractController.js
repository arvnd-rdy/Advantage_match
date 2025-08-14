const { Contract, User, ConsultingRequest, Proposal, ProjectMilestone, Invoice, TimeLog } = require('../models');
const { Op } = require('sequelize');

// Create new contract
exports.createContract = async (req, res) => {
  try {
    const {
      consultantId,
      organizationId,
      consultingRequestId,
      proposalId,
      title,
      description,
      contractType,
      startDate,
      endDate,
      totalAmount,
      currency,
      paymentTerms,
      milestones,
      hourlyRate,
      estimatedHours,
      terms,
      deliverables
    } = req.body;

    const userId = req.user.id;

    // Validate required fields
    if (!consultantId || !organizationId || !title || !contractType || !startDate) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: consultantId, organizationId, title, contractType, startDate'
      });
    }

    // Verify users exist and are active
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

    // Check authorization - only consultant or organization can create
    if (userId !== consultantId && userId !== organizationId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to create this contract'
      });
    }

    // Generate contract number
    const contractNumber = `CON-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const contract = await Contract.create({
      contract_number: contractNumber,
      consultant_id: consultantId,
      organization_id: organizationId,
      consulting_request_id: consultingRequestId,
      proposal_id: proposalId,
      title,
      description,
      contract_type: contractType,
      start_date: startDate,
      end_date: endDate,
      total_amount: totalAmount,
      currency: currency || 'USD',
      payment_terms: paymentTerms,
      hourly_rate: hourlyRate,
      estimated_hours: estimatedHours,
      terms: terms,
      deliverables: JSON.stringify(deliverables),
      status: 'draft',
      created_by: userId
    });

    // Create milestones if provided
    if (milestones && milestones.length > 0) {
      const milestoneData = milestones.map(milestone => ({
        contract_id: contract.id,
        consultant_id: consultantId,
        organization_id: organizationId,
        title: milestone.title,
        description: milestone.description,
        due_date: milestone.dueDate,
        amount: milestone.amount,
        status: 'pending'
      }));

      await ProjectMilestone.bulkCreate(milestoneData);
    }

    res.status(201).json({
      success: true,
      message: 'Contract created successfully',
      data: { contract }
    });

  } catch (error) {
    console.error('Create contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create contract',
      error: error.message
    });
  }
};

// Get contract by ID
exports.getContract = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const contract = await Contract.findByPk(id, {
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
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: ['id', 'title', 'description']
        },
        {
          model: Proposal,
          as: 'proposal',
          attributes: ['id', 'title', 'proposed_amount']
        },
        {
          model: ProjectMilestone,
          as: 'milestones',
          order: [['due_date', 'ASC']]
        }
      ]
    });

    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization
    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this contract'
      });
    }

    res.json({
      success: true,
      data: { contract }
    });

  } catch (error) {
    console.error('Get contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contract',
      error: error.message
    });
  }
};

// Get user's contracts
exports.getUserContracts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {
      [Op.or]: [
        { consultant_id: userId },
        { organization_id: userId }
      ]
    };

    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Contract.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_image']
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
        contracts: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user contracts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contracts',
      error: error.message
    });
  }
};

// Update contract
exports.updateContract = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization
    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this contract'
      });
    }

    // Don't allow updating certain fields in active contracts
    if (contract.status === 'active') {
      const restrictedFields = ['consultant_id', 'organization_id', 'total_amount'];
      const hasRestrictedUpdates = restrictedFields.some(field => updateData.hasOwnProperty(field));
      
      if (hasRestrictedUpdates) {
        return res.status(400).json({
          success: false,
          message: 'Cannot modify core contract details while active'
        });
      }
    }

    // Parse deliverables if provided
    if (updateData.deliverables && typeof updateData.deliverables === 'object') {
      updateData.deliverables = JSON.stringify(updateData.deliverables);
    }

    await contract.update(updateData);

    res.json({
      success: true,
      message: 'Contract updated successfully',
      data: { contract }
    });

  } catch (error) {
    console.error('Update contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contract',
      error: error.message
    });
  }
};

// Sign contract
exports.signContract = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { signature, signedAt } = req.body;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization
    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to sign this contract'
      });
    }

    const updateData = {};
    const currentDate = signedAt || new Date();

    if (contract.consultant_id === userId) {
      updateData.consultant_signed_at = currentDate;
      updateData.consultant_signature = signature;
    } else {
      updateData.organization_signed_at = currentDate;
      updateData.organization_signature = signature;
    }

    await contract.update(updateData);

    // Check if both parties have signed
    const updatedContract = await Contract.findByPk(id);
    if (updatedContract.consultant_signed_at && updatedContract.organization_signed_at) {
      await updatedContract.update({ status: 'active' });
    }

    res.json({
      success: true,
      message: 'Contract signed successfully',
      data: { contract: updatedContract }
    });

  } catch (error) {
    console.error('Sign contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sign contract',
      error: error.message
    });
  }
};

// Cancel contract
exports.cancelContract = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { reason } = req.body;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization
    if (contract.consultant_id !== userId && contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this contract'
      });
    }

    // Only allow cancellation for certain statuses
    if (!['draft', 'pending', 'active'].includes(contract.status)) {
      return res.status(400).json({
        success: false,
        message: 'Contract cannot be cancelled in current status'
      });
    }

    await contract.update({
      status: 'cancelled',
      cancelled_at: new Date(),
      cancelled_by: userId,
      cancellation_reason: reason
    });

    res.json({
      success: true,
      message: 'Contract cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel contract',
      error: error.message
    });
  }
};

// Complete contract
exports.completeContract = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const contract = await Contract.findByPk(id);
    if (!contract) {
      return res.status(404).json({
        success: false,
        message: 'Contract not found'
      });
    }

    // Check authorization - only organization can mark as completed
    if (contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only organization can mark contract as completed'
      });
    }

    if (contract.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Only active contracts can be completed'
      });
    }

    await contract.update({
      status: 'completed',
      completed_at: new Date()
    });

    res.json({
      success: true,
      message: 'Contract marked as completed'
    });

  } catch (error) {
    console.error('Complete contract error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete contract',
      error: error.message
    });
  }
};

// Get contract statistics
exports.getContractStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalContracts = await Contract.count({
      where: {
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ]
      }
    });

    const activeContracts = await Contract.count({
      where: {
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ],
        status: 'active'
      }
    });

    const completedContracts = await Contract.count({
      where: {
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ],
        status: 'completed'
      }
    });

    const totalValue = await Contract.findOne({
      attributes: [
        [Contract.sequelize.fn('SUM', Contract.sequelize.col('total_amount')), 'totalValue']
      ],
      where: {
        [Op.or]: [
          { consultant_id: userId },
          { organization_id: userId }
        ],
        status: { [Op.in]: ['active', 'completed'] }
      },
      raw: true
    });

    res.json({
      success: true,
      data: {
        totalContracts,
        activeContracts,
        completedContracts,
        pendingContracts: totalContracts - activeContracts - completedContracts,
        totalValue: parseFloat(totalValue?.totalValue || 0)
      }
    });

  } catch (error) {
    console.error('Get contract stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contract statistics',
      error: error.message
    });
  }
};
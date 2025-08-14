const { Invoice, Contract, User, ProjectMilestone, TimeLog, Payment } = require('../models');
const { Op } = require('sequelize');

// Create new invoice
exports.createInvoice = async (req, res) => {
  try {
    const {
      contractId,
      milestoneId,
      invoiceType,
      amount,
      description,
      lineItems,
      expenses,
      dueDate,
      paymentTermsDays,
      taxRate,
      discountPercentage,
      notes
    } = req.body;

    const userId = req.user.id;

    if (!contractId || !amount || !invoiceType) {
      return res.status(400).json({
        success: false,
        message: 'Contract ID, amount, and invoice type are required'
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

    if (contract.consultant_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can create invoices'
      });
    }

    if (contract.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Can only create invoices for active contracts'
      });
    }

    // Calculate totals
    const subtotal = parseFloat(amount);
    const taxAmount = taxRate ? (subtotal * parseFloat(taxRate) / 100) : 0;
    const discountAmount = discountPercentage ? (subtotal * parseFloat(discountPercentage) / 100) : 0;
    const totalAmount = subtotal + taxAmount - discountAmount;

    // Calculate due date
    const issueDue = new Date();
    const calculatedDueDate = dueDate || new Date(issueDue.getTime() + (paymentTermsDays || 30) * 24 * 60 * 60 * 1000);

    const invoice = await Invoice.create({
      contract_id: contractId,
      consultant_id: contract.consultant_id,
      organization_id: contract.organization_id,
      milestone_id: milestoneId,
      invoice_type: invoiceType,
      amount: subtotal,
      subtotal,
      tax_amount: taxAmount,
      tax_rate: taxRate,
      discount_amount: discountAmount,
      discount_percentage: discountPercentage,
      total_amount: totalAmount,
      currency: contract.currency || 'USD',
      description,
      line_items: JSON.stringify(lineItems),
      expenses: JSON.stringify(expenses),
      notes,
      issue_date: issueDue,
      due_date: calculatedDueDate,
      payment_terms_days: paymentTermsDays || 30,
      status: 'draft'
    });

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      data: { invoice }
    });

  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create invoice',
      error: error.message
    });
  }
};

// Get invoice by ID
exports.getInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const invoice = await Invoice.findByPk(id, {
      include: [
        {
          model: Contract,
          as: 'contract',
          attributes: ['id', 'title', 'contract_number']
        },
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'email']
        },
        {
          model: User,
          as: 'organization',
          attributes: ['id', 'first_name', 'last_name', 'email']
        },
        {
          model: ProjectMilestone,
          as: 'milestone',
          attributes: ['id', 'title', 'description']
        },
        {
          model: Payment,
          as: 'payments',
          order: [['created_at', 'DESC']]
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Check authorization
    if (invoice.consultant_id !== userId && invoice.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this invoice'
      });
    }

    res.json({
      success: true,
      data: { invoice }
    });

  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoice',
      error: error.message
    });
  }
};

// Get user's invoices
exports.getUserInvoices = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { status, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    
    // Set filter based on user role
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    if (status) {
      whereClause.status = status;
    }

    const { count, rows } = await Invoice.findAndCountAll({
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
        invoices: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user invoices error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoices',
      error: error.message
    });
  }
};

// Update invoice
exports.updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Only consultant can update invoices
    if (invoice.consultant_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can update invoices'
      });
    }

    // Can't update paid invoices
    if (invoice.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update paid invoices'
      });
    }

    // Recalculate totals if amount changes
    if (updateData.amount || updateData.taxRate || updateData.discountPercentage) {
      const subtotal = parseFloat(updateData.amount || invoice.amount);
      const taxRate = parseFloat(updateData.taxRate || invoice.tax_rate || 0);
      const discountPercentage = parseFloat(updateData.discountPercentage || invoice.discount_percentage || 0);
      
      const taxAmount = (subtotal * taxRate / 100);
      const discountAmount = (subtotal * discountPercentage / 100);
      const totalAmount = subtotal + taxAmount - discountAmount;

      updateData.subtotal = subtotal;
      updateData.tax_amount = taxAmount;
      updateData.discount_amount = discountAmount;
      updateData.total_amount = totalAmount;
    }

    // Parse JSON fields
    if (updateData.lineItems && typeof updateData.lineItems === 'object') {
      updateData.line_items = JSON.stringify(updateData.lineItems);
      delete updateData.lineItems;
    }
    
    if (updateData.expenses && typeof updateData.expenses === 'object') {
      updateData.expenses = JSON.stringify(updateData.expenses);
    }

    await invoice.update(updateData);

    res.json({
      success: true,
      message: 'Invoice updated successfully',
      data: { invoice }
    });

  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update invoice',
      error: error.message
    });
  }
};

// Send invoice
exports.sendInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.consultant_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can send invoices'
      });
    }

    if (invoice.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Only draft invoices can be sent'
      });
    }

    await invoice.update({
      status: 'sent',
      sent_at: new Date()
    });

    res.json({
      success: true,
      message: 'Invoice sent successfully'
    });

  } catch (error) {
    console.error('Send invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send invoice',
      error: error.message
    });
  }
};

// Mark invoice as viewed
exports.markAsViewed = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    // Only organization can mark as viewed
    if (invoice.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized'
      });
    }

    if (invoice.status === 'sent') {
      await invoice.update({
        status: 'viewed',
        viewed_at: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Invoice marked as viewed'
    });

  } catch (error) {
    console.error('Mark invoice as viewed error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark invoice as viewed',
      error: error.message
    });
  }
};

// Delete invoice
exports.deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: 'Invoice not found'
      });
    }

    if (invoice.consultant_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only consultant can delete invoices'
      });
    }

    // Can only delete draft invoices
    if (invoice.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Can only delete draft invoices'
      });
    }

    await invoice.destroy();

    res.json({
      success: true,
      message: 'Invoice deleted successfully'
    });

  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete invoice',
      error: error.message
    });
  }
};

// Get invoice statistics
exports.getInvoiceStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const whereClause = {};
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    const totalInvoices = await Invoice.count({ where: whereClause });

    const paidInvoices = await Invoice.count({
      where: { ...whereClause, status: 'paid' }
    });

    const pendingInvoices = await Invoice.count({
      where: { ...whereClause, status: { [Op.in]: ['sent', 'viewed'] } }
    });

    const overdueInvoices = await Invoice.count({
      where: {
        ...whereClause,
        status: { [Op.in]: ['sent', 'viewed'] },
        due_date: { [Op.lt]: new Date() }
      }
    });

    const totalAmount = await Invoice.findOne({
      attributes: [
        [Invoice.sequelize.fn('SUM', Invoice.sequelize.col('total_amount')), 'total']
      ],
      where: { ...whereClause, status: 'paid' },
      raw: true
    });

    const pendingAmount = await Invoice.findOne({
      attributes: [
        [Invoice.sequelize.fn('SUM', Invoice.sequelize.col('total_amount')), 'total']
      ],
      where: { ...whereClause, status: { [Op.in]: ['sent', 'viewed'] } },
      raw: true
    });

    res.json({
      success: true,
      data: {
        totalInvoices,
        paidInvoices,
        pendingInvoices,
        overdueInvoices,
        totalAmount: parseFloat(totalAmount?.total || 0),
        pendingAmount: parseFloat(pendingAmount?.total || 0)
      }
    });

  } catch (error) {
    console.error('Get invoice stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch invoice statistics',
      error: error.message
    });
  }
};
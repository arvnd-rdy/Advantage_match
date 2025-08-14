const { Payment, Invoice, Contract, User } = require('../models');
const { Op } = require('sequelize');

// Create payment
exports.createPayment = async (req, res) => {
  try {
    const {
      invoiceId,
      contractId,
      amount,
      paymentMethod,
      paymentReference,
      notes,
      externalTransactionId
    } = req.body;

    const userId = req.user.id;

    if (!amount || (!invoiceId && !contractId)) {
      return res.status(400).json({
        success: false,
        message: 'Amount and either invoice ID or contract ID are required'
      });
    }

    let invoice = null;
    let contract = null;

    // Get invoice if provided
    if (invoiceId) {
      invoice = await Invoice.findByPk(invoiceId, {
        include: [{ model: Contract, as: 'contract' }]
      });
      
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: 'Invoice not found'
        });
      }
      
      contract = invoice.contract;
    } else {
      contract = await Contract.findByPk(contractId);
      if (!contract) {
        return res.status(404).json({
          success: false,
          message: 'Contract not found'
        });
      }
    }

    // Check authorization - only organization can make payments
    if (contract.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only organization can make payments'
      });
    }

    // Validate payment amount
    if (invoice) {
      const remainingAmount = invoice.total_amount - (invoice.paid_amount || 0);
      if (parseFloat(amount) > remainingAmount) {
        return res.status(400).json({
          success: false,
          message: 'Payment amount exceeds remaining invoice balance'
        });
      }
    }

    const payment = await Payment.create({
      invoice_id: invoiceId,
      contract_id: contract.id,
      consultant_id: contract.consultant_id,
      organization_id: contract.organization_id,
      amount: parseFloat(amount),
      currency: contract.currency || 'USD',
      payment_method: paymentMethod || 'bank_transfer',
      payment_reference: paymentReference,
      status: 'completed', // In real app, this would be 'pending' until confirmed
      notes,
      external_transaction_id: externalTransactionId,
      processed_at: new Date()
    });

    // Update invoice if applicable
    if (invoice) {
      const newPaidAmount = (invoice.paid_amount || 0) + parseFloat(amount);
      const newStatus = newPaidAmount >= invoice.total_amount ? 'paid' : 'partially_paid';
      
      await invoice.update({
        paid_amount: newPaidAmount,
        payment_status: newStatus === 'paid' ? 'paid' : 'partial',
        status: newStatus,
        last_payment_date: new Date()
      });

      if (newStatus === 'paid') {
        await invoice.update({ paid_at: new Date() });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Payment created successfully',
      data: { payment }
    });

  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment',
      error: error.message
    });
  }
};

// Get payment by ID
exports.getPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const payment = await Payment.findByPk(id, {
      include: [
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'total_amount']
        },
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
        }
      ]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check authorization
    if (payment.consultant_id !== userId && payment.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this payment'
      });
    }

    res.json({
      success: true,
      data: { payment }
    });

  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment',
      error: error.message
    });
  }
};

// Get user's payments
exports.getUserPayments = async (req, res) => {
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

    const { count, rows } = await Payment.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Invoice,
          as: 'invoice',
          attributes: ['id', 'invoice_number', 'total_amount']
        },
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
        payments: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user payments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    });
  }
};

// Update payment status
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    const userId = req.user.id;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    const payment = await Payment.findByPk(id, {
      include: [{ model: Invoice, as: 'invoice' }]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check authorization - both parties can update status
    if (payment.consultant_id !== userId && payment.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this payment'
      });
    }

    const updateData = { status };
    if (notes) updateData.notes = notes;

    // Set processed date for completed payments
    if (status === 'completed' && payment.status !== 'completed') {
      updateData.processed_at = new Date();
    }

    await payment.update(updateData);

    // Update invoice status if applicable
    if (payment.invoice) {
      let invoiceStatus;
      if (status === 'completed') {
        const totalPaid = await Payment.sum('amount', {
          where: {
            invoice_id: payment.invoice_id,
            status: 'completed'
          }
        });
        
        if (totalPaid >= payment.invoice.total_amount) {
          invoiceStatus = 'paid';
        } else {
          invoiceStatus = 'partially_paid';
        }
      } else if (status === 'failed' || status === 'refunded') {
        // Recalculate invoice status
        const totalPaid = await Payment.sum('amount', {
          where: {
            invoice_id: payment.invoice_id,
            status: 'completed'
          }
        });
        
        invoiceStatus = totalPaid > 0 ? 'partially_paid' : 'sent';
      }

      if (invoiceStatus) {
        await payment.invoice.update({
          status: invoiceStatus,
          payment_status: invoiceStatus === 'paid' ? 'paid' : 'partial'
        });
      }
    }

    res.json({
      success: true,
      message: 'Payment status updated successfully',
      data: { payment }
    });

  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update payment status',
      error: error.message
    });
  }
};

// Refund payment
exports.refundPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, reason } = req.body;
    const userId = req.user.id;

    const payment = await Payment.findByPk(id, {
      include: [{ model: Invoice, as: 'invoice' }]
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Only organization can initiate refunds
    if (payment.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Only organization can initiate refunds'
      });
    }

    if (payment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only refund completed payments'
      });
    }

    const refundAmount = amount ? parseFloat(amount) : payment.amount;
    
    if (refundAmount > payment.amount) {
      return res.status(400).json({
        success: false,
        message: 'Refund amount cannot exceed original payment amount'
      });
    }

    // Create refund record (as negative payment)
    const refund = await Payment.create({
      invoice_id: payment.invoice_id,
      contract_id: payment.contract_id,
      consultant_id: payment.consultant_id,
      organization_id: payment.organization_id,
      amount: -refundAmount,
      currency: payment.currency,
      payment_method: payment.payment_method,
      status: 'completed',
      payment_type: 'refund',
      notes: reason || 'Refund',
      processed_at: new Date(),
      parent_payment_id: payment.id
    });

    // Update original payment if partial refund
    if (refundAmount < payment.amount) {
      await payment.update({
        status: 'partially_refunded',
        refunded_amount: (payment.refunded_amount || 0) + refundAmount
      });
    } else {
      await payment.update({
        status: 'refunded',
        refunded_amount: payment.amount
      });
    }

    res.json({
      success: true,
      message: 'Payment refunded successfully',
      data: { refund }
    });

  } catch (error) {
    console.error('Refund payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refund payment',
      error: error.message
    });
  }
};

// Get payment statistics
exports.getPaymentStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const whereClause = {};
    if (userRole === 'consultant') {
      whereClause.consultant_id = userId;
    } else {
      whereClause.organization_id = userId;
    }

    const totalPayments = await Payment.count({ 
      where: { ...whereClause, amount: { [Op.gt]: 0 } }
    });

    const completedPayments = await Payment.count({
      where: { ...whereClause, status: 'completed', amount: { [Op.gt]: 0 } }
    });

    const pendingPayments = await Payment.count({
      where: { ...whereClause, status: 'pending', amount: { [Op.gt]: 0 } }
    });

    const totalAmount = await Payment.findOne({
      attributes: [
        [Payment.sequelize.fn('SUM', Payment.sequelize.col('amount')), 'total']
      ],
      where: { ...whereClause, status: 'completed', amount: { [Op.gt]: 0 } },
      raw: true
    });

    const thisMonthAmount = await Payment.findOne({
      attributes: [
        [Payment.sequelize.fn('SUM', Payment.sequelize.col('amount')), 'total']
      ],
      where: {
        ...whereClause,
        status: 'completed',
        amount: { [Op.gt]: 0 },
        created_at: {
          [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      },
      raw: true
    });

    const refunds = await Payment.count({
      where: { ...whereClause, amount: { [Op.lt]: 0 } }
    });

    res.json({
      success: true,
      data: {
        totalPayments,
        completedPayments,
        pendingPayments,
        refunds,
        totalAmount: parseFloat(totalAmount?.total || 0),
        thisMonthAmount: parseFloat(thisMonthAmount?.total || 0)
      }
    });

  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment statistics',
      error: error.message
    });
  }
};
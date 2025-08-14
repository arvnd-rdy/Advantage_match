const { UserSubscription, SubscriptionPlan, User } = require('../models');
const { Op } = require('sequelize');

// Get user's current subscription
exports.getCurrentSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await UserSubscription.findOne({
      where: { 
        user_id: userId,
        status: { [Op.in]: ['active', 'trial'] }
      },
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan',
          attributes: ['id', 'name', 'price', 'billing_cycle', 'features', 'max_requests']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: { subscription }
    });

  } catch (error) {
    console.error('Get current subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription',
      error: error.message
    });
  }
};

// Get all available subscription plans
exports.getSubscriptionPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.findAll({
      where: { is_active: true },
      order: [['price', 'ASC']]
    });

    res.json({
      success: true,
      data: { plans }
    });

  } catch (error) {
    console.error('Get subscription plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription plans',
      error: error.message
    });
  }
};

// Subscribe to a plan
exports.subscribe = async (req, res) => {
  try {
    console.log('Subscribe request - user:', req.user);
    console.log('Subscribe request - params:', req.params);
    console.log('Subscribe request - body:', req.body);
    
    const userId = req.user?.id;
    const planId = req.params.planId; // Get planId from URL parameters
    const { paymentMethodId } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID is required'
      });
    }

    // Check if plan exists
    const plan = await SubscriptionPlan.findByPk(planId);
    if (!plan || !plan.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found'
      });
    }

    // Check for existing active subscription
    const existingSubscription = await UserSubscription.findOne({
      where: {
        user_id: userId,
        status: { [Op.in]: ['active', 'trial'] }
      }
    });

    if (existingSubscription) {
      return res.status(400).json({
        success: false,
        message: 'User already has an active subscription'
      });
    }

    // Calculate subscription period
    const startDate = new Date();
    const endDate = new Date();
    
    if (plan.billing_cycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else if (plan.billing_cycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    // Create subscription
    const subscription = await UserSubscription.create({
      user_id: userId,
      plan_id: planId,
      status: 'active',
      start_date: startDate,
      end_date: endDate,
      payment_method: paymentMethodId || 'manual',
      auto_renewal: true
    });

    // Get subscription with plan details
    const subscriptionWithPlan = await UserSubscription.findByPk(subscription.id, {
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan',
          attributes: ['id', 'name', 'price', 'billing_cycle', 'features']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Subscription created successfully',
      data: { subscription: subscriptionWithPlan }
    });

  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create subscription',
      error: error.message
    });
  }
};

// Cancel subscription
exports.cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await UserSubscription.findOne({
      where: {
        user_id: userId,
        status: { [Op.in]: ['active', 'trial'] }
      }
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    await subscription.update({
      status: 'cancelled',
      cancelled_at: new Date(),
      auto_renewal: false
    });

    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel subscription',
      error: error.message
    });
  }
};

// Reactivate subscription
exports.reactivateSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await UserSubscription.findOne({
      where: {
        user_id: userId,
        status: 'cancelled'
      },
      order: [['created_at', 'DESC']]
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No cancelled subscription found'
      });
    }

    // Check if subscription hasn't expired
    if (subscription.end_date < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Subscription has expired and cannot be reactivated'
      });
    }

    await subscription.update({
      status: 'active',
      cancelled_at: null,
      auto_renewal: true
    });

    res.json({
      success: true,
      message: 'Subscription reactivated successfully'
    });

  } catch (error) {
    console.error('Reactivate subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reactivate subscription',
      error: error.message
    });
  }
};

// Update subscription (upgrade/downgrade)
exports.updateSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({
        success: false,
        message: 'Plan ID is required'
      });
    }

    const newPlan = await SubscriptionPlan.findByPk(planId);
    if (!newPlan || !newPlan.is_active) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found'
      });
    }

    const currentSubscription = await UserSubscription.findOne({
      where: {
        user_id: userId,
        status: { [Op.in]: ['active', 'trial'] }
      }
    });

    if (!currentSubscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found'
      });
    }

    await currentSubscription.update({
      plan_id: planId,
      updated_at: new Date()
    });

    const updatedSubscription = await UserSubscription.findByPk(currentSubscription.id, {
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan',
          attributes: ['id', 'name', 'price', 'billing_cycle', 'features']
        }
      ]
    });

    res.json({
      success: true,
      message: 'Subscription updated successfully',
      data: { subscription: updatedSubscription }
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update subscription',
      error: error.message
    });
  }
};

// Get subscription history
exports.getSubscriptionHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await UserSubscription.findAndCountAll({
      where: { user_id: userId },
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan',
          attributes: ['id', 'name', 'price', 'billing_cycle']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        subscriptions: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get subscription history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription history',
      error: error.message
    });
  }
};

// Check subscription usage

// Placeholder functions for missing route handlers
exports.getPlanDetails = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getPlanDetails' });
};

exports.upgradeSubscription = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: upgradeSubscription' });
};

exports.downgradeSubscription = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: downgradeSubscription' });
};

exports.getBillingHistory = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getBillingHistory' });
};

exports.getInvoices = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getInvoices' });
};

exports.getInvoiceDetails = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getInvoiceDetails' });
};

exports.addPaymentMethod = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: addPaymentMethod' });
};

exports.getPaymentMethods = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getPaymentMethods' });
};

exports.updatePaymentMethod = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updatePaymentMethod' });
};

exports.removePaymentMethod = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: removePaymentMethod' });
};

exports.setDefaultPaymentMethod = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: setDefaultPaymentMethod' });
};

exports.getCurrentUsage = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getCurrentUsage' });
};

exports.getSubscriptionLimits = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getSubscriptionLimits' });
};

exports.getAvailableFeatures = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getAvailableFeatures' });
};

exports.getSubscriptionAnalytics = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getSubscriptionAnalytics' });
};

exports.handleStripeWebhook = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: handleStripeWebhook' });
};

exports.handlePayPalWebhook = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: handlePayPalWebhook' });
};

exports.getAllSubscriptions = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getAllSubscriptions' });
};

exports.updateUserSubscription = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateUserSubscription' });
};

exports.createSubscriptionPlan = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: createSubscriptionPlan' });
};

exports.updateSubscriptionPlan = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateSubscriptionPlan' });
};

exports.deleteSubscriptionPlan = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: deleteSubscriptionPlan' });
};
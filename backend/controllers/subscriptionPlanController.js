const { SubscriptionPlan, UserSubscription, User } = require('../models');
const { Op } = require('sequelize');

// Create subscription plan (admin only)
exports.createPlan = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      billingCycle,
      maxRequests,
      maxProjects,
      features,
      stripePriceId,
      isPopular,
      displayOrder
    } = req.body;

    // Check if user is admin (implement admin check based on your auth system)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    if (!name || !price || !billingCycle) {
      return res.status(400).json({
        success: false,
        message: 'Name, price, and billing cycle are required'
      });
    }

    const plan = await SubscriptionPlan.create({
      name,
      description,
      price: parseFloat(price),
      billing_cycle: billingCycle,
      max_requests: maxRequests || null,
      max_projects: maxProjects || null,
      features: JSON.stringify(features || []),
      stripe_price_id: stripePriceId,
      is_popular: isPopular || false,
      display_order: displayOrder || 0,
      is_active: true
    });

    res.status(201).json({
      success: true,
      message: 'Subscription plan created successfully',
      data: { plan }
    });

  } catch (error) {
    console.error('Create subscription plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create subscription plan',
      error: error.message
    });
  }
};

// Get all subscription plans
exports.getAllPlans = async (req, res) => {
  try {
    const { includeInactive = false } = req.query;

    const whereClause = {};
    if (!includeInactive) {
      whereClause.is_active = true;
    }

    const plans = await SubscriptionPlan.findAll({
      where: whereClause,
      order: [['display_order', 'ASC'], ['price', 'ASC']]
    });

    res.json({
      success: true,
      data: { plans }
    });

  } catch (error) {
    console.error('Get all plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription plans',
      error: error.message
    });
  }
};

// Get active subscription plans for public display
exports.getActivePlans = async (req, res) => {
  try {
    const { billingCycle } = req.query;

    const whereClause = { is_active: true };
    
    if (billingCycle) {
      whereClause.billing_cycle = billingCycle;
    }

    const plans = await SubscriptionPlan.findAll({
      where: whereClause,
      order: [['display_order', 'ASC'], ['price', 'ASC']]
    });

    res.json({
      success: true,
      data: { plans }
    });

  } catch (error) {
    console.error('Get active plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch active subscription plans',
      error: error.message
    });
  }
};

// Get subscription plan by ID
exports.getPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const plan = await SubscriptionPlan.findByPk(id, {
      include: [
        {
          model: UserSubscription,
          as: 'subscriptions',
          attributes: ['id', 'user_id', 'status', 'start_date', 'end_date'],
          where: { status: { [Op.in]: ['active', 'trial'] } },
          required: false
        }
      ]
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found'
      });
    }

    // Add subscriber count
    const subscriberCount = plan.subscriptions ? plan.subscriptions.length : 0;
    const planData = {
      ...plan.toJSON(),
      subscriberCount
    };
    delete planData.subscriptions;

    res.json({
      success: true,
      data: { plan: planData }
    });

  } catch (error) {
    console.error('Get subscription plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch subscription plan',
      error: error.message
    });
  }
};

// Update subscription plan
exports.updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const plan = await SubscriptionPlan.findByPk(id);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found'
      });
    }

    // Parse features if provided
    if (updateData.features && typeof updateData.features === 'object') {
      updateData.features = JSON.stringify(updateData.features);
    }

    // Convert camelCase to snake_case for database fields
    const dbUpdateData = {};
    Object.keys(updateData).forEach(key => {
      switch (key) {
        case 'billingCycle':
          dbUpdateData.billing_cycle = updateData[key];
          break;
        case 'maxRequests':
          dbUpdateData.max_requests = updateData[key];
          break;
        case 'maxProjects':
          dbUpdateData.max_projects = updateData[key];
          break;
        case 'stripePriceId':
          dbUpdateData.stripe_price_id = updateData[key];
          break;
        case 'isPopular':
          dbUpdateData.is_popular = updateData[key];
          break;
        case 'displayOrder':
          dbUpdateData.display_order = updateData[key];
          break;
        case 'isActive':
          dbUpdateData.is_active = updateData[key];
          break;
        default:
          dbUpdateData[key] = updateData[key];
      }
    });

    await plan.update(dbUpdateData);

    res.json({
      success: true,
      message: 'Subscription plan updated successfully',
      data: { plan }
    });

  } catch (error) {
    console.error('Update subscription plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update subscription plan',
      error: error.message
    });
  }
};

// Delete/Deactivate subscription plan
exports.deactivatePlan = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const plan = await SubscriptionPlan.findByPk(id);
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Subscription plan not found'
      });
    }

    // Check if plan has active subscribers
    const activeSubscribers = await UserSubscription.count({
      where: {
        plan_id: id,
        status: { [Op.in]: ['active', 'trial'] }
      }
    });

    if (activeSubscribers > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot deactivate plan with ${activeSubscribers} active subscribers`
      });
    }

    // Deactivate instead of delete to preserve historical data
    await plan.update({ is_active: false });

    res.json({
      success: true,
      message: 'Subscription plan deactivated successfully'
    });

  } catch (error) {
    console.error('Deactivate subscription plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate subscription plan',
      error: error.message
    });
  }
};

// Get plan statistics
exports.getPlanStats = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const totalPlans = await SubscriptionPlan.count();
    const activePlans = await SubscriptionPlan.count({ where: { is_active: true } });

    // Get subscriber stats by plan
    const planSubscriberStats = await SubscriptionPlan.findAll({
      attributes: [
        'id',
        'name',
        'price',
        'billing_cycle',
        [
          SubscriptionPlan.sequelize.literal(
            '(SELECT COUNT(*) FROM user_subscriptions WHERE plan_id = SubscriptionPlan.id AND status IN ("active", "trial"))'
          ),
          'activeSubscribers'
        ],
        [
          SubscriptionPlan.sequelize.literal(
            '(SELECT COUNT(*) FROM user_subscriptions WHERE plan_id = SubscriptionPlan.id)'
          ),
          'totalSubscribers'
        ]
      ],
      where: { is_active: true },
      order: [['display_order', 'ASC']]
    });

    // Calculate revenue by plan
    const revenueStats = await UserSubscription.findAll({
      attributes: [
        'plan_id',
        [UserSubscription.sequelize.fn('COUNT', UserSubscription.sequelize.col('id')), 'subscriptionCount'],
        [UserSubscription.sequelize.literal('plan.price'), 'planPrice'],
        [UserSubscription.sequelize.literal('plan.billing_cycle'), 'billingCycle']
      ],
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan',
          attributes: ['name', 'price', 'billing_cycle']
        }
      ],
      where: { status: { [Op.in]: ['active', 'trial'] } },
      group: ['plan_id'],
      raw: false
    });

    // Calculate total monthly recurring revenue (MRR)
    let totalMRR = 0;
    revenueStats.forEach(stat => {
      const price = parseFloat(stat.dataValues.planPrice);
      const count = parseInt(stat.dataValues.subscriptionCount);
      const cycle = stat.dataValues.billingCycle;
      
      if (cycle === 'monthly') {
        totalMRR += price * count;
      } else if (cycle === 'yearly') {
        totalMRR += (price / 12) * count;
      }
    });

    res.json({
      success: true,
      data: {
        totalPlans,
        activePlans,
        inactivePlans: totalPlans - activePlans,
        planSubscriberStats,
        totalMRR: Math.round(totalMRR * 100) / 100,
        totalActiveSubscriptions: await UserSubscription.count({
          where: { status: { [Op.in]: ['active', 'trial'] } }
        })
      }
    });

  } catch (error) {
    console.error('Get plan stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plan statistics',
      error: error.message
    });
  }
};

// Get plan comparison data
exports.getPlanComparison = async (req, res) => {
  try {
    const { billingCycle = 'monthly' } = req.query;

    const plans = await SubscriptionPlan.findAll({
      where: {
        is_active: true,
        billing_cycle: billingCycle
      },
      order: [['display_order', 'ASC'], ['price', 'ASC']]
    });

    // Format for comparison table
    const comparisonData = plans.map(plan => ({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: plan.price,
      billingCycle: plan.billing_cycle,
      maxRequests: plan.max_requests,
      maxProjects: plan.max_projects,
      features: JSON.parse(plan.features || '[]'),
      isPopular: plan.is_popular,
      stripePriceId: plan.stripe_price_id
    }));

    res.json({
      success: true,
      data: { plans: comparisonData }
    });

  } catch (error) {
    console.error('Get plan comparison error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch plan comparison data',
      error: error.message
    });
  }
};

// Check plan limits for user
exports.checkPlanLimits = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's current subscription
    const subscription = await UserSubscription.findOne({
      where: {
        user_id: userId,
        status: { [Op.in]: ['active', 'trial'] }
      },
      include: [
        {
          model: SubscriptionPlan,
          as: 'plan'
        }
      ]
    });

    if (!subscription) {
      return res.json({
        success: true,
        data: {
          hasSubscription: false,
          limits: null,
          usage: null
        }
      });
    }

    const plan = subscription.plan;
    
    // Get current usage (you'll need to implement usage tracking)
    // For now, returning mock data
    const currentUsage = {
      requests: 0, // Would be calculated from actual usage
      projects: 0  // Would be calculated from actual usage
    };

    const limits = {
      maxRequests: plan.max_requests,
      maxProjects: plan.max_projects,
      features: JSON.parse(plan.features || '[]')
    };

    const usage = {
      requestsUsed: currentUsage.requests,
      requestsRemaining: plan.max_requests ? plan.max_requests - currentUsage.requests : null,
      projectsUsed: currentUsage.projects,
      projectsRemaining: plan.max_projects ? plan.max_projects - currentUsage.projects : null
    };

    res.json({
      success: true,
      data: {
        hasSubscription: true,
        planName: plan.name,
        limits,
        usage,
        subscription: {
          id: subscription.id,
          status: subscription.status,
          startDate: subscription.start_date,
          endDate: subscription.end_date
        }
      }
    });

  } catch (error) {
    console.error('Check plan limits error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check plan limits',
      error: error.message
    });
  }
};
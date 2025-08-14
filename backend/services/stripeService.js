const { stripe, PLAN_CONFIGS } = require('../config/stripe');
const UserSubscription = require('../models/sequelize/UserSubscriptionSequelize');
const User = require('../models/sequelize/UserSequelize');

class StripeService {
  // Create or get Stripe customer
  async createOrGetCustomer(user) {
    try {
      // Check if user already has a Stripe customer ID
      if (user.stripe_customer_id) {
        return await stripe.customers.retrieve(user.stripe_customer_id);
      }

      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        name: `${user.first_name} ${user.last_name}`,
        metadata: {
          userId: user.id.toString(),
          role: user.role
        }
      });

      // Update user with Stripe customer ID
      await User.update(
        { stripe_customer_id: customer.id },
        { where: { id: user.id } }
      );

      return customer;
    } catch (error) {
      console.error('Error creating/getting Stripe customer:', error);
      throw error;
    }
  }

  // Create payment intent for subscription
  async createPaymentIntent(userId, planId, paymentMethodId) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const customer = await this.createOrGetCustomer(user);
      const planConfig = this.getPlanConfig(user.role, planId);

      if (!planConfig || !planConfig.stripePriceId) {
        throw new Error('Invalid plan or free plan selected');
      }

      // Attach payment method to customer
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customer.id,
      });

      // Set as default payment method
      await stripe.customers.update(customer.id, {
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{ price: planConfig.stripePriceId }],
        default_payment_method: paymentMethodId,
        expand: ['latest_invoice.payment_intent'],
      });

      return subscription;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  // Create subscription (for free plans or after successful payment)
  async createSubscription(userId, planId, stripeSubscriptionId = null) {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('User not found');
      }

      const planConfig = this.getPlanConfig(user.role, planId);
      if (!planConfig) {
        throw new Error('Invalid plan');
      }

      // Check if user already has an active subscription
      const existingSubscription = await UserSubscription.findOne({
        where: { 
          user_id: userId,
          status: 'active'
        }
      });

      if (existingSubscription) {
        // Cancel existing subscription if upgrading/downgrading
        if (stripeSubscriptionId && existingSubscription.stripe_subscription_id) {
          await stripe.subscriptions.cancel(existingSubscription.stripe_subscription_id);
        }
        
        // Update existing subscription
        await existingSubscription.update({
          plan_id: planId,
          stripe_subscription_id: stripeSubscriptionId,
          status: 'active',
          start_date: new Date(),
          end_date: planConfig.price === 0 ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          updated_at: new Date()
        });

        return existingSubscription;
      } else {
        // Create new subscription
        const subscription = await UserSubscription.create({
          user_id: userId,
          plan_id: planId,
          stripe_subscription_id: stripeSubscriptionId,
          status: 'active',
          start_date: new Date(),
          end_date: planConfig.price === 0 ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          auto_renew: planConfig.price > 0,
          created_at: new Date(),
          updated_at: new Date()
        });

        return subscription;
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  // Get plan configuration
  getPlanConfig(userRole, planId) {
    return PLAN_CONFIGS[userRole]?.[planId] || null;
  }

  // Cancel subscription
  async cancelSubscription(userId) {
    try {
      const subscription = await UserSubscription.findOne({
        where: { 
          user_id: userId,
          status: 'active'
        }
      });

      if (!subscription) {
        throw new Error('No active subscription found');
      }

      // Cancel Stripe subscription if exists
      if (subscription.stripe_subscription_id) {
        await stripe.subscriptions.cancel(subscription.stripe_subscription_id);
      }

      // Update local subscription status
      await subscription.update({
        status: 'cancelled',
        auto_renew: false,
        updated_at: new Date()
      });

      return subscription;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      throw error;
    }
  }

  // Get subscription details
  async getSubscription(userId) {
    try {
      const subscription = await UserSubscription.findOne({
        where: { user_id: userId },
        order: [['created_at', 'DESC']]
      });

      if (!subscription) {
        return null;
      }

      // Get user to determine role
      const user = await User.findByPk(userId);
      const planConfig = this.getPlanConfig(user.role, subscription.plan_id);

      return {
        ...subscription.toJSON(),
        planConfig
      };
    } catch (error) {
      console.error('Error getting subscription:', error);
      throw error;
    }
  }

  // Create billing portal session
  async createBillingPortalSession(userId, returnUrl) {
    try {
      const user = await User.findByPk(userId);
      if (!user || !user.stripe_customer_id) {
        throw new Error('User or Stripe customer not found');
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: user.stripe_customer_id,
        return_url: returnUrl,
      });

      return session;
    } catch (error) {
      console.error('Error creating billing portal session:', error);
      throw error;
    }
  }
}

module.exports = new StripeService();

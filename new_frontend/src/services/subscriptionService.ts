import api from './api';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  stripePriceId?: string;
}

export interface PaymentMethod {
  id: string;
  type: string;
  last4?: string;
  brand?: string;
  expMonth?: number;
  expYear?: number;
  isDefault: boolean;
}

export interface Subscription {
  id: string;
  planId: string;
  status: 'active' | 'cancelled' | 'past_due' | 'incomplete';
  startDate: string;
  endDate?: string;
  stripeSubscriptionId?: string;
  plan: SubscriptionPlan;
}

export interface PaymentIntent {
  clientSecret: string;
  id: string;
}

class SubscriptionService {
  // Get all available subscription plans
  async getPlans(): Promise<SubscriptionPlan[]> {
    const response = await api.get('/subscriptions/plans');
    return response.data.data || response.data;
  }

  // Get current user's subscription
  async getCurrentSubscription(): Promise<Subscription | null> {
    try {
      const response = await api.get('/subscriptions/me');
      return response.data.data || response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Create payment intent for subscription
  async createPaymentIntent(planId: string, paymentMethodId: string): Promise<PaymentIntent> {
    const response = await api.post(`/subscriptions/subscribe/${planId}`, {
      paymentMethodId
    });
    return response.data;
  }

  // Subscribe to a plan
  async subscribe(planId: string, paymentMethodId?: string): Promise<Subscription> {
    const response = await api.post(`/subscriptions/subscribe/${planId}`, {
      paymentMethodId
    });
    return response.data.data || response.data;
  }

  // Upgrade subscription
  async upgradeSubscription(planId: string): Promise<Subscription> {
    const response = await api.put(`/subscriptions/upgrade/${planId}`);
    return response.data.data || response.data;
  }

  // Cancel subscription
  async cancelSubscription(): Promise<void> {
    await api.post('/subscriptions/cancel');
  }

  // Get billing history
  async getBillingHistory(): Promise<any[]> {
    const response = await api.get('/subscriptions/billing-history');
    return response.data.data || response.data;
  }

  // Get invoices
  async getInvoices(): Promise<any[]> {
    const response = await api.get('/subscriptions/invoices');
    return response.data.data || response.data;
  }

  // Get payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await api.get('/subscriptions/payment-methods');
    return response.data.data || response.data;
  }

  // Add payment method
  async addPaymentMethod(paymentMethodId: string): Promise<PaymentMethod> {
    const response = await api.post('/subscriptions/payment-methods', {
      paymentMethodId
    });
    return response.data.data || response.data;
  }

  // Create billing portal session
  async createBillingPortalSession(returnUrl: string): Promise<{ url: string }> {
    const response = await api.post('/subscriptions/billing-portal', {
      returnUrl
    });
    return response.data;
  }
}

export default new SubscriptionService(); 
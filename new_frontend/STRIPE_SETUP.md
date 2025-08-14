# Stripe Integration Setup Guide

## Overview
The billing page has been updated with real Stripe integration. Here's what you need to do to complete the setup:

## 1. Environment Configuration
Create a `.env` file in the `new_frontend` directory with the following variables:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Stripe Configuration
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

## 2. Backend Configuration
Make sure your backend has the following environment variables set:

```env
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## 3. Stripe Dashboard Setup
1. Go to your Stripe Dashboard
2. Navigate to Developers > API Keys
3. Copy your Publishable Key and Secret Key
4. Update your environment files with these keys

## 4. Webhook Configuration (Optional)
For production, set up webhooks in your Stripe Dashboard:
- Endpoint: `https://yourdomain.com/api/user-subscriptions/webhooks/stripe`
- Events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

## 5. Testing
Use Stripe's test card numbers:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`
- Expiry: Any future date
- CVC: Any 3 digits

## Features Implemented
- ✅ Real Stripe Elements for secure card input
- ✅ Payment method creation and subscription management
- ✅ Real-time subscription status display
- ✅ Error handling and user feedback
- ✅ Integration with existing backend API
- ✅ Responsive design with loading states

## Files Modified/Created
- `src/services/subscriptionService.ts` - API service for subscriptions
- `src/config/stripe.ts` - Stripe configuration
- `src/components/StripePaymentForm.tsx` - Reusable payment form
- `src/pages/Subscription/Billing.tsx` - Updated billing page
- `src/pages/Consultant/Dashboard.tsx` - Updated subscription card

## Next Steps
1. Add your Stripe keys to the environment files
2. Test the payment flow with test cards
3. Deploy and test in production
4. Set up webhooks for production use 
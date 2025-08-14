const Stripe = require('stripe');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Stripe Price IDs mapping to your products
const STRIPE_PRICES = {
  consultant: {
    professional: 'price_1Rj4AEFJdFvLjcgWFjta1XvL', // $29/month
    premium: 'price_1Rj4AvFJdFvLjcgWgcQREMux'        // $79/month
  },
  organization: {
    business: 'price_1Rj4BiFJdFvLjcgWoQzMfril',      // $99/month
    enterprise: 'price_1Rj4ByFJdFvLjcgWwX1h0Dtv'     // $299/month
  }
};

// Plan configurations matching your Stripe products
const PLAN_CONFIGS = {
  consultant: {
    basic: {
      name: 'Basic',
      price: 0,
      stripePriceId: null,
      features: {
        maxApplicationsMonthly: 3,
        maxDocuments: 2,
        prioritySupport: false,
        featuredProfile: false
      }
    },
    professional: {
      name: 'Professional',
      price: 29,
      stripePriceId: STRIPE_PRICES.consultant.professional,
      features: {
        maxApplicationsMonthly: 10,
        maxDocuments: -1, // unlimited
        prioritySupport: true,
        featuredProfile: false
      }
    },
    premium: {
      name: 'Premium',
      price: 79,
      stripePriceId: STRIPE_PRICES.consultant.premium,
      features: {
        maxApplicationsMonthly: -1, // unlimited
        maxDocuments: -1, // unlimited
        prioritySupport: true,
        featuredProfile: true
      }
    }
  },
  organization: {
    basic: {
      name: 'Basic',
      price: 0,
      stripePriceId: null,
      features: {
        maxContactsMonthly: 3,
        maxTeamMembers: 1,
        prioritySupport: false,
        dedicatedManager: false
      }
    },
    business: {
      name: 'Business',
      price: 99,
      stripePriceId: STRIPE_PRICES.organization.business,
      features: {
        maxContactsMonthly: 15,
        maxTeamMembers: 5,
        prioritySupport: true,
        dedicatedManager: false
      }
    },
    enterprise: {
      name: 'Enterprise',
      price: 299,
      stripePriceId: STRIPE_PRICES.organization.enterprise,
      features: {
        maxContactsMonthly: -1, // unlimited
        maxTeamMembers: 20,
        prioritySupport: true,
        dedicatedManager: true
      }
    }
  }
};

module.exports = {
  stripe,
  STRIPE_PRICES,
  PLAN_CONFIGS
};

import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with your publishable key
// You'll need to add this to your .env file: VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51Rj2k1FJdFvLjcgW9MymHhXFh9JieCR8ome5qn50XlkQayp3IXLzenkVi04BUENSlgIPiSfnnk2XhcibbPyrWAYh00V8Y17DMy';

console.log('Stripe Key:', stripeKey);

const stripePromise = loadStripe(stripeKey);

export default stripePromise; 
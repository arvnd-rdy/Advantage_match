import React from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const StripeTest: React.FC = () => {
  const stripe = useStripe();
  const elements = useElements();

  console.log('StripeTest - stripe:', stripe);
  console.log('StripeTest - elements:', elements);

  return (
    <div className="border border-gray-300 rounded-md p-4">
      <h3 className="text-lg font-medium mb-4">Stripe Test</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Test Card Input
          </label>
          <div className="border border-gray-300 rounded-md p-3 bg-white">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
              }}
            />
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          <p>Stripe loaded: {stripe ? 'Yes' : 'No'}</p>
          <p>Elements loaded: {elements ? 'Yes' : 'No'}</p>
        </div>
      </div>
    </div>
  );
};

export default StripeTest; 
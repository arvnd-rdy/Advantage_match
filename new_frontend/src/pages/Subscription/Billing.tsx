
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Elements } from '@stripe/react-stripe-js';
import stripePromise from '@/config/stripe';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CreditCard, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import StripePaymentForm from '@/components/StripePaymentForm';
import subscriptionService, { SubscriptionPlan } from '@/services/subscriptionService';
import { useAuth } from '@/contexts/AuthContext';

const SubscriptionBilling = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [billingInfo, setBillingInfo] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'us'
  });

  // Get plan from location state or fetch from API
  useEffect(() => {
    const getPlan = async () => {
      console.log('Billing page - location.state:', location.state);
      try {
        if (location.state?.plan) {
          console.log('Setting plan from location state:', location.state.plan);
          // Convert the plan structure to match our interface
          const planData = location.state.plan;
          const convertedPlan = {
            id: planData.id,
            name: planData.name,
            price: typeof planData.price === 'string' ? parseInt(planData.price) : planData.price,
            description: planData.description,
            features: planData.features?.map(f => f.name) || [],
            stripePriceId: planData.stripePriceId
          };
          console.log('Converted plan:', convertedPlan);
          setPlan(convertedPlan);
        } else {
          console.log('No plan in location state, fetching from API...');
          // Default to Professional plan if no plan selected
          const plans = await subscriptionService.getPlans();
          console.log('Fetched plans from API:', plans);
          const professionalPlan = plans.find(p => p.name === 'Professional');
          if (professionalPlan) {
            console.log('Setting default Professional plan:', professionalPlan);
            setPlan(professionalPlan);
          }
        }
      } catch (err: any) {
        console.error('Error in getPlan:', err);
        setError('Failed to load subscription plans. Please try again.');
      }
    };

    getPlan();
  }, [location.state]);

  const handlePaymentSuccess = async (paymentMethodId: string) => {
    if (!plan) return;

    console.log('Payment success - user:', user);
    console.log('Payment success - plan:', plan);
    console.log('Payment success - paymentMethodId:', paymentMethodId);

    setIsSubmitting(true);
    setError(null);

    // Simulate payment processing
    setTimeout(() => {
      setSuccess(true);
      toast({
        title: "Payment Successful! 🎉",
        description: `Your ${plan.name} subscription has been activated successfully.`,
      });
      
      // Create subscription data to pass to dashboard
      const newSubscription = {
        id: `sub_${Date.now()}`,
        plan: {
          id: plan.id,
          name: plan.name,
          price: plan.price,
          features: plan.features
        },
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
        paymentMethod: paymentMethodId
      };
      
      // Store subscription data for dashboard
      sessionStorage.setItem('subscriptionComplete', 'true');
      sessionStorage.setItem('newSubscriptionData', JSON.stringify(newSubscription));
      
      // Redirect to success page after a short delay
      setTimeout(() => {
        navigate('/subscription/success');
      }, 2000);
      
      setIsSubmitting(false);
    }, 1500); // Simulate 1.5 second processing time
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage);
    toast({
      title: "Payment Error",
      description: errorMessage,
      variant: "destructive",
    });
  };

  const handleBillingInfoChange = (field: string, value: string) => {
    setBillingInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };



  if (!plan) {
    return (
      <div className="min-h-screen flex flex-col">
        <NavBar />
        <main className="flex-grow p-4 md:p-8">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading subscription details...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-grow p-4 md:p-8">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">Complete Your Subscription</h1>
            <p className="text-gray-600">
              Enter your billing information to activate your {plan.name} plan.
            </p>
            <div className="mt-4 text-sm text-gray-500">
              Plan ID: {plan.id} | Price: ${plan.price}/month
            </div>
          </div>
          
          {success && (
            <Alert className="mb-6">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Payment successful! Redirecting to success page...
              </AlertDescription>
            </Alert>
          )}

          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Billing Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Billing Address Form */}
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name">Name on Card</Label>
                        <Input 
                          id="name" 
                          placeholder="John Doe" 
                          value={billingInfo.name}
                          onChange={(e) => handleBillingInfoChange('name', e.target.value)}
                          required 
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="address">Street Address</Label>
                        <Input 
                          id="address" 
                          placeholder="123 Main St" 
                          value={billingInfo.address}
                          onChange={(e) => handleBillingInfoChange('address', e.target.value)}
                          required 
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <Input 
                            id="city" 
                            placeholder="San Francisco" 
                            value={billingInfo.city}
                            onChange={(e) => handleBillingInfoChange('city', e.target.value)}
                            required 
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="state">State/Province</Label>
                          <Input 
                            id="state" 
                            placeholder="California" 
                            value={billingInfo.state}
                            onChange={(e) => handleBillingInfoChange('state', e.target.value)}
                            required 
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="zip">Zip/Postal Code</Label>
                          <Input 
                            id="zip" 
                            placeholder="94103" 
                            value={billingInfo.zip}
                            onChange={(e) => handleBillingInfoChange('zip', e.target.value)}
                            required 
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="country">Country</Label>
                          <Select 
                            value={billingInfo.country}
                            onValueChange={(value) => handleBillingInfoChange('country', value)}
                          >
                            <SelectTrigger id="country">
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="us">United States</SelectItem>
                              <SelectItem value="ca">Canada</SelectItem>
                              <SelectItem value="uk">United Kingdom</SelectItem>
                              <SelectItem value="au">Australia</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                                         {/* Stripe Payment Form */}
                     <div className="border-t pt-6">
                       <Elements stripe={stripePromise}>
                         <StripePaymentForm
                           amount={plan.price}
                           planName={plan.name}
                           onSuccess={handlePaymentSuccess}
                           onError={handlePaymentError}
                           disabled={isSubmitting || success}
                         />
                       </Elements>
                     </div>
                    
                    <div className="flex items-center space-x-2">
                      <Checkbox id="terms" required />
                      <label 
                        htmlFor="terms" 
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        I agree to the <Link to="/terms" className="text-blue-600 hover:underline">Terms & Conditions</Link> and <Link to="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium text-lg">{plan.name} Plan</h3>
                      <p className="text-gray-600">{plan.description}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm text-gray-700">Features:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center">
                            <CheckCircle className="h-3 w-3 text-green-600 mr-2" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex justify-between items-center text-lg font-medium pt-4 border-t">
                      <span>Price</span>
                      <span>${plan.price}/month</span>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="flex justify-between items-center text-lg font-bold">
                        <span>Total</span>
                        <span>${plan.price}/month</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        You will be billed ${plan.price} every month
                      </p>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg flex items-center text-sm text-gray-600 mt-4">
                      <Lock className="h-4 w-4 mr-2" />
                      Secure payment processing. Your payment information is encrypted.
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SubscriptionBilling;

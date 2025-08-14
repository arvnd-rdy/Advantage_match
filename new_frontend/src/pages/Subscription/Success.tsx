
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NavBar from '@/components/NavBar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Home, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const SubscriptionSuccess = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subscriptionComplete, setSubscriptionComplete] = useState(false);

  useEffect(() => {
    // Check if subscription was actually completed
    const isComplete = sessionStorage.getItem('subscriptionComplete') === 'true';
    setSubscriptionComplete(isComplete);

    if (!isComplete) {
      // Redirect to plans if no subscription was completed
      navigate('/subscription/plans');
    }

    // Clean up session storage when component unmounts
    return () => {
      // Don't clear here - let the dashboard use it first
    };
  }, [navigate]);

  if (!subscriptionComplete) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-grow flex items-center justify-center p-4 md:p-8">
        <div className="container mx-auto max-w-2xl">
          <Card className="text-center">
            <CardHeader className="pb-8">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
                Payment Successful! 🎉
              </CardTitle>
              <p className="text-lg text-gray-600">
                Your subscription has been activated successfully. Welcome to InsightAdvantage!
              </p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">What's Next?</h3>
                <div className="space-y-3 text-left">
                  <div className="flex items-center">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-600 text-sm font-medium">1</span>
                    </div>
                    <span className="text-gray-700">Complete your profile to get started</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-600 text-sm font-medium">2</span>
                    </div>
                    <span className="text-gray-700">Explore available opportunities</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-blue-600 text-sm font-medium">3</span>
                    </div>
                    <span className="text-gray-700">Connect with organizations</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to={user?.role === 'consultant' ? '/consultant/dashboard' : '/organization/dashboard'}>
                  <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
                    <User className="w-4 h-4 mr-2" />
                    Go to Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="w-full sm:w-auto">
                    <Home className="w-4 h-4 mr-2" />
                    Back to Home
                  </Button>
                </Link>
              </div>

              <div className="text-sm text-gray-500 pt-4 border-t">
                <p>You will receive a confirmation email shortly with your subscription details.</p>
                <p className="mt-1">Need help? Contact our support team.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SubscriptionSuccess;

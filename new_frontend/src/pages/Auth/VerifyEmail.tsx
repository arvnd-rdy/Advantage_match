import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import api from '@/services/api';

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isResending, setIsResending] = useState(false);
  
  // Get email from location state or fallback
  const email = location.state?.email || 'your email';
  const role = location.state?.role || 'consultant';

  const handleResend = async () => {
    setIsResending(true);
    try {
      await api.post('/auth/resend-verification', { email });
      toast({
        title: "Verification email sent",
        description: "Please check your inbox for the verification link.",
      });
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      
      toast({
        title: "Failed to send email",
        description: errorMessage || "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleSkipForNow = () => {
    // Navigate to appropriate welcome page based on role
    if (role === 'consultant') {
      navigate('/onboarding/consultant/welcome');
    } else {
      navigate('/onboarding/organization/welcome');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 flex flex-col items-center">
        <div className="mb-6">
          <span className="inline-block bg-green-100 rounded-full p-4 mb-4">
            <svg width="48" height="48" fill="none" viewBox="0 0 24 24">
              <path d="M2 6.5A2.5 2.5 0 014.5 4h15A2.5 2.5 0 0122 6.5v11a2.5 2.5 0 01-2.5 2.5h-15A2.5 2.5 0 012 17.5v-11z" stroke="#22c55e" strokeWidth="2"/>
              <path d="M22 6.5l-10 7L2 6.5" stroke="#22c55e" strokeWidth="2"/>
            </svg>
          </span>
        </div>
        <h2 className="text-2xl font-bold mb-2 text-center">Verify your email to continue</h2>
        <p className="text-gray-600 text-center mb-6">
          We just sent an email to <span className="font-semibold">{email}</span>.<br/>
          Please check your inbox and click the link to verify your address.
        </p>
        <div className="flex flex-col gap-3 w-full mb-4">
          <Button 
            onClick={handleResend}
            disabled={isResending}
            className="w-full"
          >
            {isResending ? 'Sending...' : 'Resend verification email'}
          </Button>
          <Button 
            variant="outline" 
            onClick={handleSkipForNow}
            className="w-full"
          >
            Skip for now
          </Button>
        </div>
        <p className="text-sm text-gray-500 text-center">
          You can verify your email later from your account settings.
        </p>
      </div>
    </div>
  );
};

export default VerifyEmail; 
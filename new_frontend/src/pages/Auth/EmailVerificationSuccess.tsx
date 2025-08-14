import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/api';

const EmailVerificationSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { user, login } = useAuth();
  const [isVerifying, setIsVerifying] = useState(true);
  const [isVerified, setIsVerified] = useState(false);

  const verifyEmail = useCallback(async (token: string) => {
    try {
      const response = await api.post('/auth/verify-email', { token });
      
      if (response.data.success) {
        setIsVerified(true);
        toast({
          title: "Email verified successfully!",
          description: "Your email has been verified. You can now access all features.",
        });

        // Update user context if logged in
        if (user && response.data.data?.user) {
          login(localStorage.getItem('token') || '', response.data.data.user);
        }
      }
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : undefined;
      
      toast({
        title: "Verification failed",
        description: errorMessage || "Failed to verify email. The link may be expired or invalid.",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  }, [toast, user, login]);

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      verifyEmail(token);
    } else {
      setIsVerifying(false);
      toast({
        title: "Invalid verification link",
        description: "The verification link is missing or invalid.",
        variant: "destructive",
      });
    }
  }, [searchParams, verifyEmail, toast]);

  const handleContinue = () => {
    if (user?.role === 'consultant') {
      navigate('/onboarding/consultant/welcome');
    } else if (user?.role === 'organization') {
      navigate('/onboarding/organization/welcome');
    } else {
      navigate('/login');
    }
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 flex flex-col items-center">
          <div className="mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
          <h2 className="text-2xl font-bold mb-2 text-center">Verifying your email...</h2>
          <p className="text-gray-600 text-center">Please wait while we verify your email address.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 flex flex-col items-center">
        <div className="mb-6">
          <span className={`inline-block rounded-full p-4 mb-4 ${
            isVerified ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {isVerified ? (
              <svg width="48" height="48" fill="none" viewBox="0 0 24 24">
                <path d="M20 6L9 17l-5-5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="48" height="48" fill="none" viewBox="0 0 24 24">
                <path d="M18 6L6 18M6 6l12 12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </span>
        </div>
        <h2 className="text-2xl font-bold mb-2 text-center">
          {isVerified ? 'Email verified successfully!' : 'Verification failed'}
        </h2>
        <p className="text-gray-600 text-center mb-6">
          {isVerified 
            ? 'Your email has been verified. You can now access all features of your account.'
            : 'The verification link is invalid or has expired. Please try requesting a new verification email.'
          }
        </p>
        <div className="flex flex-col gap-3 w-full">
          {isVerified ? (
            <Button onClick={handleContinue} className="w-full">
              Continue to your account
            </Button>
          ) : (
            <>
              <Button onClick={() => navigate('/register/verify-email')} className="w-full">
                Resend verification email
              </Button>
              <Button variant="outline" onClick={() => navigate('/login')} className="w-full">
                Back to login
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationSuccess;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { onboardingService } from '@/services/onboardingService';
import { toast } from 'sonner';
import { CheckCircle, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Step11CompleteRegistration = () => {
  const navigate = useNavigate();
  const { user, updateOnboardingStatus } = useAuth();
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Fire confetti when component mounts (reaching final step)
  useEffect(() => {
    // Small celebration for reaching the final step
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 }
    });
  }, []);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!termsAgreed || !privacyAgreed) {
      toast.error('Please agree to both Terms of Service and Privacy Policy');
      return;
    }

    setSubmitting(true);
    
    try {
      // Save final step data
      await onboardingService.saveStep('consultant', 11, {
        termsAgreed: true,
        privacyAgreed: true,
        completedAt: new Date().toISOString()
      });
      
      // Wait a moment for the save to complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mark onboarding as complete
      await onboardingService.complete();
      
      // Update auth context
      if (updateOnboardingStatus) {
        updateOnboardingStatus(true, 11);
      }
      
      // Clean up local storage
      localStorage.removeItem('onboardingDraft');
      localStorage.removeItem('onboardingStep');
      localStorage.setItem('onboardingComplete', 'true');
      
      setCompleted(true);
      
      // Big celebration!
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      function randomInRange(min: number, max: number) {
        return Math.random() * (max - min) + min;
      }

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
      }, 250);
      
      toast.success('🎉 Congratulations! Your profile is complete!');
      
      // Navigate after a short delay to let user see the success state
      setTimeout(() => {
        navigate('/consultant/dashboard');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      toast.error('Failed to complete registration. Please try again.');
      setSubmitting(false);
    }
  };

  const handleBack = () => navigate('/onboarding/consultant/step-10');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 11 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">
          {completed ? '🎉 Welcome to Insight Advantage!' : 'One Last Step!'}
        </h1>
        <p className="text-gray-600 text-center max-w-2xl">
          {completed 
            ? 'Your consultant profile is now complete. Get ready to connect with amazing opportunities!'
            : 'Review and accept our terms to complete your registration and start your journey.'}
        </p>
      </header>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-4xl">
          {!completed ? (
            <form onSubmit={handleComplete} className="space-y-6">
              {/* Summary Card */}
              <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-8 text-center mb-8">
                <Sparkles className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  You're Almost There, {user?.firstName || 'Consultant'}!
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Your profile is 99% complete. Just accept our terms below and you'll be ready to start connecting with clients and showcasing your expertise.
                </p>
              </div>

              {/* Terms and Privacy */}
              <div className="space-y-4 max-w-2xl mx-auto">
                {/* Terms of Service */}
                <div className="bg-white border rounded-lg p-6">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={termsAgreed}
                      onChange={(e) => setTermsAgreed(e.target.checked)}
                      className="mt-1 h-5 w-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                      required
                    />
                    <label htmlFor="terms" className="ml-3 flex-1">
                      <span className="text-gray-900 font-medium">Terms of Service</span>
                      <p className="text-sm text-gray-600 mt-1">
                        I agree to the Insight Advantage{' '}
                        <a 
                          href="/terms" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-700 underline inline-flex items-center gap-1"
                        >
                          Terms of Service
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </p>
                    </label>
                  </div>
                </div>

                {/* Privacy Policy */}
                <div className="bg-white border rounded-lg p-6">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="privacy"
                      checked={privacyAgreed}
                      onChange={(e) => setPrivacyAgreed(e.target.checked)}
                      className="mt-1 h-5 w-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
                      required
                    />
                    <label htmlFor="privacy" className="ml-3 flex-1">
                      <span className="text-gray-900 font-medium">Privacy Policy</span>
                      <p className="text-sm text-gray-600 mt-1">
                        I agree to the Insight Advantage{' '}
                        <a 
                          href="/privacy" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-700 underline inline-flex items-center gap-1"
                        >
                          Privacy Policy
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </p>
                    </label>
                  </div>
                </div>

                {/* Info Alert */}
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertDescription className="text-sm text-blue-800">
                    By completing your registration, you'll gain access to:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Your personalized consultant dashboard</li>
                      <li>Job matching based on your skills and preferences</li>
                      <li>Direct messaging with potential clients</li>
                      <li>Project management tools</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>
            </form>
          ) : (
            // Success State
            <div className="text-center py-12">
              <div className="mb-8">
                <CheckCircle className="w-24 h-24 text-green-600 mx-auto animate-bounce" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Registration Complete!
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Redirecting you to your dashboard...
              </p>
              <div className="animate-pulse">
                <div className="h-2 bg-green-200 rounded-full w-64 mx-auto">
                  <div className="h-2 bg-green-600 rounded-full animate-[width] transition-all duration-2000" style={{ width: '100%' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      {!completed && (
        <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center shadow-lg">
          <Button 
            variant="outline" 
            onClick={handleBack}
            disabled={submitting}
          >
            Back
          </Button>
          <Button
            type="submit"
            onClick={handleComplete}
            disabled={!termsAgreed || !privacyAgreed || submitting}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Completing...
              </>
            ) : (
              <>
                Complete My Profile
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
          <div className="w-[100px]"></div> {/* Spacer to maintain layout */}
        </footer>
      )}
    </div>
  );
};

export default Step11CompleteRegistration;

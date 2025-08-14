import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { X, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import useOnboardingStatus from '@/hooks/useOnboardingStatus';

interface OnboardingBannerProps {
  userType: 'consultant' | 'organization';
  profileCompletion: number;
  onDismiss?: () => void;
}

const OnboardingBanner: React.FC<OnboardingBannerProps> = ({ 
  userType, 
  profileCompletion, 
  onDismiss 
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    hasSkippedOnboarding, 
    isOnboardingInProgress, 
    hasNotStartedOnboarding,
    getOnboardingPath,
    isOnboardingTrulyComplete,
  } = useOnboardingStatus();
  const [isVisible, setIsVisible] = useState(true);

  const userName = user?.firstName || 'there';

  const handleCompleteProfile = () => {
    // Use the user's actual role instead of the userType prop to avoid mismatches
    const actualUserType = user?.role === 'consultant' ? 'consultant' : 'organization';

    // Always get the appropriate onboarding path
    let onboardingPath = getOnboardingPath(actualUserType);
    
    // If no path returned (supposedly complete), but profile is incomplete, restart
    if (!onboardingPath && profileCompletion < 100) {
      onboardingPath = actualUserType === 'consultant' 
        ? '/onboarding/consultant/welcome'
        : '/onboarding/organization/welcome';
    }
    
    if (onboardingPath) {
      navigate(onboardingPath);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) {
      onDismiss();
    }
    // Store dismissal in sessionStorage (not localStorage) so it resets on new session
    sessionStorage.setItem(`onboardingBannerDismissed_${user?.id}`, 'true');
  };

  // Check if banner was dismissed this session
  const wasDismissedThisSession = sessionStorage.getItem(`onboardingBannerDismissed_${user?.id}`) === 'true';

  // IMPORTANT: Show banner if onboarding is not truly complete OR profile is incomplete
  // Remove the 80% threshold - show until 100% complete
  if (!isVisible || wasDismissedThisSession) {
    return null;
  }

  // Always show if onboarding is not truly complete
  if (!isOnboardingTrulyComplete) {
    // Banner should be visible
  } else if (profileCompletion >= 100) {
    // Only hide if BOTH onboarding is complete AND profile is 100%
    return null;
  }

  const getProgressColor = (completion: number) => {
    if (completion < 30) return 'bg-red-500';
    if (completion < 60) return 'bg-yellow-500';
    if (completion < 80) return 'bg-green-500';
    return 'bg-green-600';
  };

  const getProgressMessage = (completion: number) => {
    if (!user?.onboardingCompleted || completion < 100) {
      return 'Complete your onboarding to unlock all platform features and start connecting';
    }
    return 'Your profile is complete! You\'re all set to use the platform.';
  };

  const getIcon = (completion: number) => {
    if (completion < 30) return <AlertCircle className="w-5 h-5 text-red-500" />;
    if (completion < 60) return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    if (completion < 80) return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <CheckCircle className="w-5 h-5 text-green-600" />;
  };

  const getButtonText = () => {
    if (hasNotStartedOnboarding) return 'Start Onboarding';
    if (hasSkippedOnboarding) return 'Resume Onboarding';
    if (isOnboardingInProgress) return 'Continue Onboarding';
    if (profileCompletion < 100) return 'Complete Profile';
    return 'View Profile';
  };

  return (
    <Card className="border-l-4 border-l-orange-500 bg-gradient-to-r from-orange-50 to-yellow-50 shadow-md">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {getIcon(profileCompletion)}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">
                  {profileCompletion < 100 ? 'Complete Your Onboarding' : 'Profile Status'}
                </h3>
                <span className="text-sm font-medium text-gray-700">
                  {profileCompletion}% complete
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                {getProgressMessage(profileCompletion)}
              </p>
              <div className="mb-3">
                <Progress 
                  value={profileCompletion} 
                  className="h-2" 
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  onClick={handleCompleteProfile}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                >
                  {getButtonText()}
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600 ml-4"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default OnboardingBanner;
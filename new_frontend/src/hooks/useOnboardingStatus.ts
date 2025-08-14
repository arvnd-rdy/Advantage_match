import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import onboardingService from '@/services/onboarding';

export const useOnboardingStatus = () => {
  const { user, isAuthenticated } = useAuth();
  const [currentStatus, setCurrentStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Load onboarding status when user is available
  useEffect(() => {
    const loadStatus = async () => {
      if (isAuthenticated && user) {
        try {
          setLoading(true);
          const status = await onboardingService.getStatus();
          setCurrentStatus(status);
        } catch (error) {
          console.error('Failed to load onboarding status:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadStatus();
  }, [isAuthenticated, user]);

  // Check if user has skipped onboarding completely
  const hasSkippedOnboarding = user?.onboardingCompleted && user?.onboardingStep === -1;

  // Check if user has completed onboarding fully  
  const hasCompletedOnboarding = user?.onboardingCompleted && user?.onboardingStep !== -1;

  // Check if user is in the middle of onboarding
  const isOnboardingInProgress = !user?.onboardingCompleted && (user?.onboardingStep || 0) > 0;

  // Check if user hasn't started onboarding at all
  const hasNotStartedOnboarding = !user?.onboardingCompleted && (!user?.onboardingStep || user?.onboardingStep === 0);

  // NEW: Check if onboarding is TRULY complete (not just marked complete)
  const isOnboardingTrulyComplete = () => {
    if (!user?.onboardingCompleted) return false;
    
    // For consultants, must have completed all 11 steps
    if (user.role === 'consultant' && user.onboardingStep < 11) return false;
    
    // For organizations, must have completed all 7 steps
    if (user.role === 'organization' && user.onboardingStep < 7) return false;
    
    // Also check profile completion from status
    const profileCompletion = currentStatus?.profileCompletion || 0;
    return profileCompletion >= 100;
  };

  // Check if we should show onboarding prompts
  const shouldShowOnboardingPrompts = !isOnboardingTrulyComplete();

  // Get the appropriate onboarding path
  const getOnboardingPath = (userType: 'consultant' | 'organization') => {
    // If user hasn't started or skipped onboarding, start from the beginning
    if (hasSkippedOnboarding || hasNotStartedOnboarding) {
      return userType === 'consultant' 
        ? '/onboarding/consultant/welcome'
        : '/onboarding/organization/welcome';
    }
    
    // If user is in the middle of onboarding, return to current step
    if (isOnboardingInProgress || !isOnboardingTrulyComplete()) {
      const step = user?.onboardingStep || 1;
      // Ensure we don't go past max steps
      const maxStep = userType === 'consultant' ? 11 : 7;
      const safeStep = Math.min(step, maxStep);
      
      return userType === 'consultant' 
        ? `/onboarding/consultant/step-${safeStep}`
        : `/onboarding/organization/step-${safeStep}`;
    }

    // If onboarding is truly complete, return null
    return null;
  };

  // Check if prompt was dismissed for this session
  const isPromptDismissed = (promptType: 'onboarding' | 'profile') => {
    return sessionStorage.getItem(`${promptType}PromptDismissed_${user?.id}`) === 'true';
  };

  // Check if reminder was set and if time has passed
  const shouldShowReminder = () => {
    if (!user) return false;
    
    const reminderTime = localStorage.getItem(`onboardingReminder_${user.id}`);
    if (!reminderTime) return true;
    
    return Date.now() >= parseInt(reminderTime);
  };

  return {
    user,
    currentStatus,
    loading,
    hasSkippedOnboarding,
    hasCompletedOnboarding,
    isOnboardingInProgress,
    hasNotStartedOnboarding,
    isOnboardingTrulyComplete: isOnboardingTrulyComplete(),
    shouldShowOnboardingPrompts,
    getOnboardingPath,
    isPromptDismissed,
    shouldShowReminder,
  };
};

export default useOnboardingStatus;
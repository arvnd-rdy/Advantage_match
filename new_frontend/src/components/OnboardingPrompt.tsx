import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, ArrowRight, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import useOnboardingStatus from '@/hooks/useOnboardingStatus';
import api from '@/services/api';

interface OnboardingPromptProps {
  userType: 'consultant' | 'organization';
  onDismiss?: () => void;
}

const OnboardingPrompt: React.FC<OnboardingPromptProps> = ({ userType, onDismiss }) => {
  const navigate = useNavigate();
  const { user, updateOnboardingStatus } = useAuth();
  const { 
    hasSkippedOnboarding, 
    shouldShowOnboardingPrompts, 
    getOnboardingPath,
    isPromptDismissed,
    shouldShowReminder 
  } = useOnboardingStatus();
  
  const [isVisible, setIsVisible] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const userName = user?.firstName || 'there';

  const handleCompleteOnboarding = () => {
    const onboardingPath = getOnboardingPath(userType);
    if (onboardingPath) {
      navigate(onboardingPath);
    }
  };

  const handleDismiss = async () => {
    setIsLoading(true);
    try {
      // Mark the prompt as dismissed in localStorage for this session
      localStorage.setItem(`onboardingPromptDismissed_${user?.id}`, 'true');
      setIsVisible(false);
      if (onDismiss) {
        onDismiss();
      }
    } catch (error) {
      console.error('Error dismissing onboarding prompt:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemindLater = async () => {
    setIsLoading(true);
    try {
      // Set a reminder timestamp for later (e.g., 24 hours from now)
      const reminderTime = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
      localStorage.setItem(`onboardingReminder_${user?.id}`, reminderTime.toString());
      setIsVisible(false);
      if (onDismiss) {
        onDismiss();
      }
    } catch (error) {
      console.error('Error setting onboarding reminder:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if prompt should be shown
  const shouldShowPrompt = () => {
    if (!user || !isVisible) return false;
    
    // Use the hook's logic for determining if prompts should show
    if (!shouldShowOnboardingPrompts) return false;
    
    // Don't show if dismissed for this session
    if (isPromptDismissed('onboarding')) return false;
    
    // Don't show if reminder is set and time hasn't passed
    if (!shouldShowReminder()) return false;
    
    return true;
  };

  if (!shouldShowPrompt()) {
    return null;
  }

  const consultantBenefits = [
    "Build a complete professional profile that attracts clients",
    "Showcase your expertise, certifications, and work experience",
    "Set your preferred rates, availability, and working style",
    "Get verified and increase your visibility to potential clients"
  ];

  const organizationBenefits = [
    "Create a compelling company profile that attracts top talent",
    "Set up your project requirements and consultant preferences",
    "Define your budget ranges, payment terms, and working style", 
    "Get verified and build trust with the consultant community"
  ];

  const benefits = userType === 'consultant' ? consultantBenefits : organizationBenefits;
  const completionTime = userType === 'consultant' ? '5-10 minutes' : '3-7 minutes';

  return (
    <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <CardTitle className="text-lg text-gray-900">
                Complete Your Onboarding Setup
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Hey {userName}! Take {completionTime} to set up your complete {userType === 'consultant' ? 'consultant' : 'company'} profile through our guided process.
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Complete your onboarding to unlock:</h4>
            <ul className="space-y-2">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start space-x-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
            <Button 
              onClick={handleCompleteOnboarding}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white flex-1"
            >
              Start Onboarding Setup
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <div className="flex gap-2 flex-1">
              <Button 
                variant="outline" 
                onClick={handleRemindLater}
                disabled={isLoading}
                className="flex-1 text-sm"
              >
                Remind Me Tomorrow
              </Button>
              <Button 
                variant="ghost" 
                onClick={handleDismiss}
                disabled={isLoading}
                className="flex-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Don't Show Again
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OnboardingPrompt;

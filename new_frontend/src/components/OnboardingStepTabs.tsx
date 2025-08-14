import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OnboardingStepTabsProps {
  userType: 'consultant' | 'organization';
  currentStep: number;
  completedSteps?: number[];
}

const OnboardingStepTabs: React.FC<OnboardingStepTabsProps> = ({
  userType,
  currentStep,
  completedSteps = []
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const consultantSteps = [
    { id: 1, name: 'Personal Details', path: '/onboarding/consultant/step-1' },
    { id: 2, name: 'Education', path: '/onboarding/consultant/step-2' },
    { id: 3, name: 'Work Experience', path: '/onboarding/consultant/step-3' },
    { id: 4, name: 'Professional Bio', path: '/onboarding/consultant/step-4' },
    { id: 5, name: 'Skills & Services', path: '/onboarding/consultant/step-5' },
    { id: 6, name: 'Certifications', path: '/onboarding/consultant/step-6' },
    { id: 7, name: 'Licenses', path: '/onboarding/consultant/step-7' },
    { id: 8, name: 'Preferences', path: '/onboarding/consultant/step-8' },
    { id: 9, name: 'Review', path: '/onboarding/consultant/step-9' },
    { id: 10, name: 'Verification', path: '/onboarding/consultant/step-10' },
    { id: 11, name: 'Complete', path: '/onboarding/consultant/step-11' }
  ];

  const organizationSteps = [
    { id: 1, name: 'Basic Info', path: '/onboarding/organization/step-1' },
    { id: 2, name: 'Contacts', path: '/onboarding/organization/step-2' },
    { id: 3, name: 'Job Basics', path: '/onboarding/organization/step-3a' },
    { id: 4, name: 'Post Request?', path: '/onboarding/organization/step-3c' },
    { id: 5, name: 'Job Description', path: '/onboarding/organization/step-4a' },
    { id: 6, name: 'Skills & Expertise', path: '/onboarding/organization/step-4b' },
    { id: 7, name: 'Scope & Duration', path: '/onboarding/organization/step-4c' },
    { id: 8, name: 'Budget & Terms', path: '/onboarding/organization/step-4d' },
    { id: 9, name: 'Review', path: '/onboarding/organization/step-5' },
    { id: 10, name: 'Verification', path: '/onboarding/organization/step-6' },
    { id: 11, name: 'Complete', path: '/onboarding/organization/step-7' }
  ];

  const steps = userType === 'consultant' ? consultantSteps : organizationSteps;
  const currentStepPath = steps.find(step => step.id === currentStep)?.path || '';

  const handleTabChange = (value: string) => {
    const step = steps.find(s => s.path === value);
    if (step) {
      // Only allow navigation to completed steps or the next available step
      const canNavigate = step.id <= currentStep || completedSteps.includes(step.id - 1);
      if (canNavigate) {
        navigate(value);
      }
    }
  };

  const isStepCompleted = (stepId: number) => {
    return completedSteps.includes(stepId);
  };

  const isStepAccessible = (stepId: number) => {
    return stepId <= currentStep || completedSteps.includes(stepId - 1);
  };

  return (
    <div className="sticky top-0 w-full bg-white border-b border-gray-200 px-4 py-3 z-30 shadow-sm">
      <Tabs 
        value={currentStepPath} 
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="w-full justify-start bg-gray-100 p-1 h-auto flex-nowrap gap-1 overflow-x-auto">
          {steps.map((step) => {
            const isCompleted = isStepCompleted(step.id);
            const isAccessible = isStepAccessible(step.id);
            const isCurrent = step.id === currentStep;
            
            return (
              <TabsTrigger
                key={step.id}
                value={step.path}
                disabled={!isAccessible}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-all duration-200",
                  "data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-sm",
                  "data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900",
                  "data-[state=inactive]:hover:bg-gray-200",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  isCompleted && !isCurrent && "bg-green-50 text-green-700 border border-green-200",
                  isCurrent && "bg-blue-600 text-white shadow-sm"
                )}
              >
                {isCompleted && !isCurrent && (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                )}
                {step.name}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>
    </div>
  );
};

export default OnboardingStepTabs; 
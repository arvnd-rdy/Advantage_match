import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { FileText, Clock, ArrowRight, CheckCircle } from 'lucide-react';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

const Step3cPostRequestDecision = () => {
  const navigate = useNavigate();

  const handlePostNow = () => {
    navigate('/onboarding/organization/step-4a');
  };

  const handleMaybeLater = () => {
navigate('/onboarding/organization/step-4a');
  };

  const handleBack = () => {
    navigate('/onboarding/organization/step-3b');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <OnboardingStepTabs 
        userType="organization" 
        currentStep={4} 
        completedSteps={[1, 2, 3]}
      />

      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 4 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Ready to Post Your First Request?</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          You can post a consulting request now or complete your profile and post later from your dashboard.
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-4xl">
          
          {/* Decision Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            
            {/* Post Now Card */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-200 rounded-xl p-8 text-center hover:shadow-lg transition-all duration-300">
              <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Post Now</h3>
              <p className="text-gray-600 mb-6">
                Create and post your first consulting request immediately. 
                Start connecting with qualified consultants right away.
              </p>
              <div className="space-y-3 text-sm text-gray-600 mb-8">
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Define your project requirements</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Set budget and timeline</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Start receiving proposals</span>
                </div>
              </div>
              <Button 
                onClick={handlePostNow}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-semibold"
              >
                Post Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* Maybe Later Card */}
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-xl p-8 text-center hover:shadow-lg transition-all duration-300">
              <div className="bg-gray-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Maybe Later</h3>
              <p className="text-gray-600 mb-6">
                Complete your profile setup first. 
                You can always post requests later from your dashboard.
              </p>
              <div className="space-y-3 text-sm text-gray-600 mb-8">
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Finish profile setup</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Explore the platform</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Post when ready</span>
                </div>
              </div>
              <Button 
                onClick={handleMaybeLater}
                variant="outline"
                className="w-full border-gray-300 bg-white hover:bg-gray-50 text-gray-700 py-3 text-lg font-semibold"
              >
                Maybe Later
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>

          {/* Additional Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
            <h4 className="font-semibold text-blue-900 mb-2">No Pressure!</h4>
            <p className="text-blue-700 text-sm">
              You can always post consulting requests from your dashboard later. 
              Take your time to explore the platform and understand how it works.
            </p>
          </div>

        </div>
      </main>

      {/* Sticky footer navigation */}
      <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center z-20 shadow">
        <Button 
          variant="outline" 
          type="button" 
          onClick={handleBack}
          className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
        >
          Back
        </Button>
        <div className="text-sm text-gray-500">
          Choose your preferred path
        </div>
        <div className="w-24">
          {/* Empty div for spacing */}
        </div>
      </footer>
    </div>
  );
};

export default Step3cPostRequestDecision; 
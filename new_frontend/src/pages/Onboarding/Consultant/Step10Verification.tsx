import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { onboardingService } from '@/services/onboardingService';
import { Client as PersonaClient } from 'persona';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

interface PersonaInquiryData {
  id: string;
  status: string;
  fields: {
    nameFirst?: string;
    nameLast?: string;
    addressStreet1?: string;
    addressCity?: string;
    addressSubdivision?: string;
    addressPostalCode?: string;
    birthdate?: string;
    emailAddress?: string;
    phoneNumber?: string;
  };
}

const Step10Verification = () => {
  const navigate = useNavigate();
  const [verificationStatus, setVerificationStatus] = useState<'ready' | 'loading' | 'completed' | 'failed' | 'error'>('ready');
  const [inquiryId, setInquiryId] = useState<string | null>(null);
  const [verificationData, setVerificationData] = useState<PersonaInquiryData | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isRetrying, setIsRetrying] = useState(false);

  // Get Persona configuration from environment variables
  const personaConfig = {
    apiKey: import.meta.env.VITE_PERSONA_API_KEY || '',
    templateId: import.meta.env.VITE_PERSONA_TEMPLATE_ID || '',
    environment: import.meta.env.VITE_PERSONA_ENVIRONMENT || 'sandbox'
  };

  // Check if Persona is properly configured (not using placeholder values)
  const isPersonaConfigured = personaConfig.apiKey && 
    personaConfig.templateId && 
    !personaConfig.apiKey.includes('placeholder') && 
    !personaConfig.templateId.includes('placeholder');
  
  // Enable mock mode when Persona is not configured
  const useMockVerification = !isPersonaConfigured;

  // Debug logging
  console.log('Persona Config:', {
    apiKey: personaConfig.apiKey,
    templateId: personaConfig.templateId,
    isPersonaConfigured,
    useMockVerification
  });

  // Mock verification simulation
  const simulateMockVerification = useCallback(() => {
    setVerificationStatus('loading');
    setErrorMessage('');
    
    // Simulate verification process
    setTimeout(() => {
      // Generate mock inquiry ID
      const mockInquiryId = `mock_inq_${Date.now()}`;
      
      // Create mock verification data
      const mockData: PersonaInquiryData = {
        id: mockInquiryId,
        status: 'completed',
        fields: {
          nameFirst: 'John',
          nameLast: 'Doe',
          emailAddress: 'john.doe@example.com',
          phoneNumber: '+1234567890'
        }
      };
      
      setInquiryId(mockInquiryId);
      setVerificationData(mockData);
      setVerificationStatus('completed');
      
      console.log('Mock verification completed:', mockData);
    }, 3000); // 3 second delay to simulate processing
  }, []);

  // Initialize Persona Inquiry or Mock Verification
  const startVerification = useCallback(() => {
    // Use mock verification if Persona is not configured
    if (useMockVerification) {
      simulateMockVerification();
      return;
    }

    setVerificationStatus('loading');
    setErrorMessage('');
    setIsRetrying(true);

    try {
      const client = new PersonaClient({
        templateId: personaConfig.templateId,
        environment: personaConfig.environment,
        onReady: () => {
          console.log('Persona Inquiry ready');
          setIsRetrying(false);
        },
        onComplete: ({ inquiryId, status, fields }: any) => {
          console.log('Persona Inquiry completed:', { inquiryId, status });
          setInquiryId(inquiryId);
          setVerificationData({ id: inquiryId, status, fields });
          
          if (status === 'completed') {
            setVerificationStatus('completed');
          } else {
            setVerificationStatus('failed');
            setErrorMessage('Verification could not be completed. Please try again.');
          }
        },
        onCancel: ({ inquiryId }: any) => {
          console.log('Persona Inquiry cancelled:', inquiryId);
          setVerificationStatus('ready');
          setIsRetrying(false);
        },
        onError: (error: any) => {
          console.error('Persona Inquiry error:', error);
          setVerificationStatus('error');
          setErrorMessage(error.message || 'An error occurred during verification.');
          setIsRetrying(false);
        }
      });

      client.start();
    } catch (error) {
      console.error('Failed to start Persona:', error);
      setVerificationStatus('error');
      setErrorMessage('Failed to initialize verification. Please try again.');
      setIsRetrying(false);
    }
  }, [useMockVerification, simulateMockVerification, personaConfig]);

  // Save verification data and proceed to next step
  const handleNext = async () => {
    if (verificationStatus !== 'completed' || !verificationData) return;

    setIsSaving(true);
    try {
      await onboardingService.saveStep('consultant', 10, {
        verificationStatus: 'completed',
        verificationData: {
          inquiryId: inquiryId,
          status: verificationData.status,
          completedAt: new Date().toISOString(),
          provider: 'persona',
          environment: personaConfig.environment,
          fields: verificationData.fields
        }
      });
      
      toast.success('Identity verification completed successfully!');
      navigate('/onboarding/consultant/step-11');
    } catch (error) {
      console.error('Failed to save verification:', error);
      toast.error('Failed to save verification. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => navigate('/onboarding/consultant/step-9');

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <OnboardingStepTabs 
        userType="consultant" 
        currentStep={10} 
        completedSteps={[1, 2, 3, 4, 5, 6, 7, 8, 9]}
      />
      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 10 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Verify your identity</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          We use Persona to securely verify your identity and ensure trust on the platform. This only takes a minute.
        </p>
      </header>
      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
          {/* Persona widget and status */}
          <div className="flex-1 flex flex-col items-center justify-center">
            {/* Show info about mock mode */}
            {useMockVerification && (
              <Alert className="mb-6 max-w-lg">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Development Mode:</strong> Using mock verification. When you're ready to use real verification:
                  <ol className="list-decimal ml-5 mt-2">
                    <li>Create a free account at <a href="https://app.withpersona.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">persona.com</a></li>
                    <li>Get your sandbox API key and template ID</li>
                    <li>Add them to your <code className="bg-gray-100 px-1 rounded">.env.local</code> file</li>
                  </ol>
                </AlertDescription>
              </Alert>
            )}

            <div className="w-full max-w-lg bg-gray-50 border rounded-lg p-8 flex flex-col items-center mb-6 relative">
              <div className="text-lg font-semibold mb-4">Identity Verification</div>
              
              {/* Verification container */}
              <div className="w-full min-h-[200px] bg-white border rounded flex items-center justify-center text-gray-400 mb-4 relative">
                {/* Ready state - show start button */}
                {verificationStatus === 'ready' && (
                  <div className="flex flex-col items-center gap-4">
                    <div className="text-center">
                      <p className="text-gray-600 mb-2">Click below to start identity verification</p>
                      <p className="text-sm text-gray-500">This typically takes 2-3 minutes</p>
                    </div>
                    <Button 
                      type="button" 
                      onClick={startVerification}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Start Verification
                    </Button>
                  </div>
                )}

                {/* Loading state */}
                {verificationStatus === 'loading' && (
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
                    <span className="text-gray-600">Loading verification...</span>
                  </div>
                )}

                {/* Completed state */}
                {verificationStatus === 'completed' && (
                  <div className="flex flex-col items-center justify-center w-full h-full gap-3">
                    <span className="mb-2">
                      <svg className="w-16 h-16 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="#22c55e" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2l4-4" stroke="#fff" />
                      </svg>
                    </span>
                    <span className="text-green-700 font-semibold text-lg">Verification complete!</span>
                    {inquiryId && (
                      <span className="text-xs text-gray-500">ID: {inquiryId}</span>
                    )}
                  </div>
                )}

                {/* Failed state */}
                {verificationStatus === 'failed' && (
                  <div className="flex flex-col items-center justify-center w-full h-full gap-3">
                    <span className="mb-2">
                      <svg className="w-16 h-16 text-red-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="#ef4444" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 9l-6 6m0-6l6 6" stroke="#fff" />
                      </svg>
                    </span>
                    <span className="text-red-700 font-semibold">Verification failed</span>
                    <p className="text-sm text-gray-600 text-center px-4">{errorMessage || 'Please try again'}</p>
                    <Button 
                      type="button" 
                      variant="outline" 
                      className="mt-2" 
                      onClick={startVerification}
                      disabled={isRetrying}
                    >
                      {isRetrying ? 'Retrying...' : 'Retry Verification'}
                    </Button>
                  </div>
                )}

                {/* Error state */}
                {verificationStatus === 'error' && (
                  <div className="flex flex-col items-center justify-center w-full h-full gap-3 p-4">
                    <span className="mb-2">
                      <svg className="w-16 h-16 text-yellow-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </span>
                    <span className="text-yellow-700 font-semibold">Configuration Error</span>
                    <p className="text-sm text-gray-600 text-center">{errorMessage}</p>
                    {isPersonaConfigured && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="mt-2" 
                        onClick={startVerification}
                      >
                        Try Again
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Mode notice */}
              <div className="text-xs text-gray-500 text-center">
                <Info className="inline-block w-3 h-3 mr-1" />
                {useMockVerification ? 'Mock verification mode (development)' : 'Running in sandbox mode for testing'}
              </div>
            </div>
          </div>
          {/* Right-side tip card */}
          <div className="hidden md:block w-full max-w-xs">
            <div className="bg-gray-50 border rounded-lg p-6 shadow-sm">
              <div className="font-semibold text-sm mb-2">Pro Tip</div>
              <div className="text-gray-700 text-sm">
                Completing your verification helps build trust and unlocks all platform features. Make sure your information matches your legal documents.
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Sticky footer navigation */}
      <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center z-20 shadow">
        <Button 
          variant="outline" 
          type="button" 
          onClick={handleBack} 
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
        >
          Back
        </Button>
        <span></span>
        <Button 
          type="button" 
          className="bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={handleNext} 
          disabled={verificationStatus !== 'completed' || isSaving}
        >
          {isSaving ? 'Saving...' : 'Continue'}
        </Button>
      </footer>
    </div>
  );
};

export default Step10Verification; 
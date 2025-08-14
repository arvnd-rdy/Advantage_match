import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { onboardingService } from '@/services/onboardingService';
import OnboardingLoader from '@/components/OnboardingLoader';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';
import { useAuth } from '@/contexts/AuthContext';

const DESIGNATIONS = [
  'CVRP', 'CVRP(p)', 'RTWDM', 'CCVE', 'ICVE', 'CCRC', 'OT', 'Reg Psychologist', 'RRP', 'RVP', 'PH.D', 'Psych D', 'MA', 'CCPE', 'PT', 'Kin', 'CPE',
  // Add the ones from database for testing
  'MBA', 'CPA', 'PMP'
];

const Step4ProfessionalBio = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [bio, setBio] = useState('');
  const [designations, setDesignations] = useState<string[]>([]);
  const [regNumbers, setRegNumbers] = useState<{ [key: string]: string }>({});
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load existing data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('Step4ProfessionalBio: Loading data for step 4...');
        const data = await onboardingService.getStepData(4);
        console.log('Step4ProfessionalBio: Raw data received from onboardingService.getStepData(4):', data);
        
        if (data) {
          console.log('Step4ProfessionalBio: Processing data fields:');
          console.log('  - data.title:', data.title);
          console.log('  - data.professionalTitle:', data.professionalTitle);
          console.log('  - data.bio:', data.bio);
          console.log('  - data.designations:', data.designations);
          console.log('  - data.regNumbers:', data.regNumbers);
          console.log('  - Full data object:', JSON.stringify(data, null, 2));
          
          const titleValue = data.title || data.professionalTitle || '';
          const bioValue = data.bio || '';
          const designationsValue = data.designations || [];
          const regNumbersValue = data.regNumbers || {};
          
          console.log('Step4ProfessionalBio: Setting state values:');
          console.log('  - title:', titleValue);
          console.log('  - bio:', bioValue);
          console.log('  - designations:', designationsValue);
          console.log('  - regNumbers:', regNumbersValue);
          
          setTitle(titleValue);
          setBio(bioValue);
          setDesignations(designationsValue);
          setRegNumbers(regNumbersValue);
          
          // Log final state values after setting
          setTimeout(() => {
            console.log('Step4ProfessionalBio: Final state values after setting:');
            console.log('  - current title state:', titleValue);
            console.log('  - current bio state:', bioValue);
            console.log('  - current designations state:', designationsValue);
            console.log('  - current regNumbers state:', regNumbersValue);
          }, 100);
        } else {
          console.log('Step4ProfessionalBio: No data received from onboardingService.getStepData(4)');
        }
      } catch (error) {
        console.error('Step4ProfessionalBio: Failed to load step 4 data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Navigation handlers
  const handleBack = () => navigate('/onboarding/consultant/step-3');
  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate reg # for OT and Reg Psychologist
    const newErrors: { [key: string]: string } = {};
    designations.forEach(d => {
      if ((d === 'OT' || d === 'Reg Psychologist') && !regNumbers[d]) {
        newErrors[d] = 'Registration number required';
      }
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    
    setSaving(true);
    try {
      await onboardingService.saveStep('consultant', 4, {
        professionalTitle: title,
        bio,
        designations,
        regNumbers
      });
      toast.success('Professional bio saved successfully!');
      navigate('/onboarding/consultant/step-5');
    } catch (error) {
      console.error('Failed to save step 4:', error);
      toast.error('Failed to save professional bio. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <OnboardingLoader />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Step Navigation Tabs */}
      <OnboardingStepTabs 
        userType="consultant" 
        currentStep={4} 
        completedSteps={[1, 2, 3]}
      />
      
      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 4 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Great. Now write a bio to tell the world about yourself.</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          Help people get to know you at a glance. What work do you do best? Tell them clearly, using paragraphs or bullet points. You can always edit later; just make sure you proofread now.
        </p>
      </header>
      {/* Main content */}
      <form onSubmit={handleNext} className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
          {/* Bio form */}
          <div className="flex-1">
            <Label htmlFor="title" className="mb-2 block">Your professional role</Label>
            <Input
              id="title"
              placeholder="Example: Accounting & Consulting"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="mb-6"
            />
            <label className="mb-2 block font-medium">Professional Designations</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {DESIGNATIONS.map(des => (
                <label key={des} className="flex items-center gap-1 text-sm">
                  <input
                    type="checkbox"
                    checked={designations.includes(des)}
                    onChange={e => {
                      if (e.target.checked) setDesignations(prev => [...prev, des]);
                      else setDesignations(prev => prev.filter(d => d !== des));
                    }}
                  />
                  {des}
                  {designations.includes(des) && (
                    <>
                      <span className="ml-1">Reg#</span>
                      <Input
                        type="text"
                        value={regNumbers[des] || ''}
                        onChange={e => setRegNumbers(prev => ({ ...prev, [des]: e.target.value }))}
                        className="w-24 h-7 px-2 text-xs"
                        placeholder="Number"
                      />
                      {(des === 'OT' || des === 'Reg Psychologist') && errors[des] && (
                        <span className="text-red-500 text-xs ml-1">{errors[des]}</span>
                      )}
                    </>
                  )}
                </label>
              ))}
            </div>
            <Label htmlFor="bio" className="mb-2 block">Professional Summary</Label>
            <textarea
              id="bio"
              placeholder="Enter your top skills, experiences, and interests. This is one of the first things clients will see on your profile."
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 mb-2"
              maxLength={1000}
            />
            <div className="text-xs text-gray-500 text-right mb-4">At least 100 characters</div>
          </div>
          {/* Right-side preview card */}
          <div className="hidden md:block w-full max-w-xs">
            <div className="bg-gray-50 border rounded-lg p-6 shadow-sm flex flex-col items-center">
              {/* User Avatar */}
              <div className="w-16 h-16 rounded-full mb-2 overflow-hidden bg-gray-200 flex items-center justify-center">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-2xl font-bold text-gray-500">
                    {user?.firstName?.[0]}{user?.lastName?.[0] || user?.email?.[0] || 'U'}
                  </div>
                )}
              </div>
              
              {/* User Name */}
              <div className="font-bold text-lg mb-1">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}` 
                  : user?.firstName || user?.email?.split('@')[0] || 'User'
                }
              </div>
              <div className="text-blue-700 font-medium mb-1">
                {title || 'Professional Consultant'}
                {designations.length > 0 && (
                  <span>, {designations.map(des => des + (regNumbers[des] ? ` (Reg# ${regNumbers[des]})` : '')).join(', ')}</span>
                )}
              </div>
              <div className="text-gray-700 text-sm mb-2 text-center">
                {bio || 'Share your professional experience, skills, and what makes you unique. This will help clients understand your expertise and how you can help them.'}
              </div>
              
              {designations.length > 0 && (
                <div className="mt-2 text-xs text-gray-700 w-full">
                  <div className="font-semibold mb-1">Designations:</div>
                  <ul className="list-disc pl-4">
                    {designations.map(des => (
                      <li key={des}>{des}{regNumbers[des] ? ` (Reg# ${regNumbers[des]})` : ''}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
      {/* Sticky footer navigation */}
      <footer className="sticky bottom-0 w-full bg-white border-t py-4 px-4 flex justify-between items-center z-20 shadow">
        <Button 
          type="button" 
          onClick={handleBack}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Back
        </Button>
        
        {/* Center: Skip button */}
        <Button 
          type="button" 
          onClick={() => navigate('/onboarding/consultant/step-5')}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          Skip for now
        </Button>
        
        {/* Right: Save & Next button */}
        <Button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={handleNext}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save & Next'}
        </Button>
      </footer>
    </div>
  );
};

export default Step4ProfessionalBio;
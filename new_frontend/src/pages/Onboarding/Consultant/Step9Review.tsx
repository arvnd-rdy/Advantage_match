import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { onboardingService } from '@/services/onboardingService';
import { toast } from 'sonner';
import OnboardingLoader from '@/components/OnboardingLoader';
import { Pencil } from 'lucide-react';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

const STEP_CONFIG = [
  { key: 'personal', label: 'Personal Details' },
  { key: 'education', label: 'Education' },
  { key: 'work', label: 'Work Experience' },
  { key: 'bio', label: 'Bio & Title' },
  { key: 'skills', label: 'Skills & Services' },
  { key: 'certs', label: 'Certifications' },
  { key: 'licenses', label: 'Licenses' },
  { key: 'prefs', label: 'Preferences & Pricing' },
];

const STEP_ROUTES = [
  '/onboarding/consultant/step-1',
  '/onboarding/consultant/step-2',
  '/onboarding/consultant/step-3',
  '/onboarding/consultant/step-4',
  '/onboarding/consultant/step-5',
  '/onboarding/consultant/step-6',
  '/onboarding/consultant/step-7',
  '/onboarding/consultant/step-8',
];

const getDraft = () => {
  // Simulate fetching from localStorage
  try {
    const data = localStorage.getItem('onboardingDraft');
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

const isStepComplete = (stepKey, draft) => {
  // Simulate required field check for each step
  switch (stepKey) {
    case 'personal': return draft.personal && draft.personal.name;
    case 'education': return draft.education && draft.education.length > 0;
    case 'work': return draft.work && draft.work.length > 0;
    case 'bio': return draft.bio && draft.bio.title;
    case 'skills': return draft.skills && draft.skills.length > 0;
    case 'certs': return draft.certs && draft.certs.length > 0;
    case 'licenses': return draft.licenses && draft.licenses.length > 0;
    case 'prefs': return draft.prefs && draft.prefs.workType;
    default: return false;
  }
};

const getStepSummary = (stepKey, draft) => {
  // Simulate summary text for each step
  switch (stepKey) {
    case 'personal': return draft.personal ? `${draft.personal.name}, ${draft.personal.city} • ${draft.personal.languages?.length || 0} languages selected` : 'No details';
    case 'education': return draft.education ? `${draft.education.length} entr${draft.education.length === 1 ? 'y' : 'ies'}` : 'No entries';
    case 'work': return draft.work ? `${draft.work.length} roles, latest: ${draft.work[0]?.title || ''}` : 'No roles';
    case 'bio': return draft.bio ? `${draft.bio.title}, ${draft.bio.degrees?.join(', ')}` : 'No bio';
    case 'skills': return draft.skills ? draft.skills.join(', ') : 'No skills';
    case 'certs': return draft.certs ? `${draft.certs.length} cert${draft.certs.length === 1 ? '' : 's'}` : 'No certs';
    case 'licenses': return draft.licenses ? `${draft.licenses[0]?.type || ''} #${draft.licenses[0]?.number || ''} (exp. ${draft.licenses[0]?.expiry || 'N/A'})` : 'No licenses';
    case 'prefs': return draft.prefs ? `${draft.prefs.pricingType}: $${draft.prefs.rate}/${draft.prefs.pricingType === 'Hourly' ? 'hr' : draft.prefs.pricingType === 'Monthly' ? 'mo' : ''} • ${draft.prefs.workMode?.join(', ')} • ${draft.prefs.payment?.join(', ')}` : 'No preferences';
    default: return '';
  }
};

const getStepDetails = (stepKey, draft) => {
  // Simulate label-value pairs for each step
  switch (stepKey) {
    case 'personal':
      return draft.personal ? Object.entries(draft.personal).map(([k, v]) => [k, v]) : [];
    case 'education':
      return draft.education ? draft.education.map((e, i) => [`Entry ${i + 1}`, `${e.degree}, ${e.institution} (${e.year})`]) : [];
    case 'work':
      return draft.work ? draft.work.map((w, i) => [`Role ${i + 1}`, `${w.title} at ${w.org} (${w.years})`]) : [];
    case 'bio':
      return draft.bio ? Object.entries(draft.bio).map(([k, v]) => [k, v]) : [];
    case 'skills':
      return draft.skills ? draft.skills.map((s, i) => [`Skill ${i + 1}`, s]) : [];
    case 'certs':
      return draft.certs ? draft.certs.map((c, i) => [`Cert ${i + 1}`, `${c.name} (${c.years})`]) : [];
    case 'licenses':
      return draft.licenses ? draft.licenses.map((l, i) => [`License ${i + 1}`, `${l.type} #${l.number} (exp. ${l.expiry})`]) : [];
    case 'prefs':
      return draft.prefs ? Object.entries(draft.prefs).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : v]) : [];
    default:
      return [];
  }
};

const Step9Review = () => {
  const navigate = useNavigate();
  const [allStepsData, setAllStepsData] = useState<any>({});
  const [openPanel, setOpenPanel] = useState('personal');
  const [missingSteps, setMissingSteps] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load all steps data
  useEffect(() => {
    const loadAllStepsData = async () => {
      try {
        setIsLoading(true);
        const stepsData: any = {};
        
        // Load data for all 8 previous steps
        for (let i = 1; i <= 8; i++) {
          try {
            const data = await onboardingService.getStepData(i);
            stepsData[`step${i}`] = data;
          } catch (error) {
            console.error(`Failed to load step ${i} data:`, error);
            stepsData[`step${i}`] = {};
          }
        }
        
        setAllStepsData(stepsData);
        
        // Check for missing data - be more flexible with validation
        const missing: string[] = [];
        if (!stepsData.step1?.firstName || !stepsData.step1?.lastName) missing.push('Personal Details');
        if (!stepsData.step2?.education || stepsData.step2.education.length === 0) missing.push('Education');
        if (!stepsData.step3?.workExperience || stepsData.step3.workExperience.length === 0) missing.push('Work Experience');
        if (!stepsData.step4?.title || !stepsData.step4?.bio) missing.push('Bio & Title');
        if (!stepsData.step5?.skills || stepsData.step5.skills.length === 0) missing.push('Skills & Services');
        if (!stepsData.step6?.certifications || stepsData.step6.certifications.length === 0) missing.push('Certifications');
        if (!stepsData.step7?.licenses || stepsData.step7.licenses.length === 0) missing.push('Licenses');
        // For step 8, only require hourly rate and at least one work preference or availability
        const step8 = stepsData.step8;
        if (!step8?.hourlyRate || 
            (!step8?.workPreferences || step8.workPreferences.length === 0) && 
            (!step8?.availability || step8.availability.length === 0)) {
          missing.push('Preferences & Pricing');
        }
        
        setMissingSteps(missing);
      } catch (error) {
        console.error('Failed to load steps data:', error);
        toast.error('Failed to load your information. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadAllStepsData();
  }, []);

  const handleEdit = (idx: number) => {
    navigate(STEP_ROUTES[idx]);
  };

  // Get step summary based on actual data
  const getStepSummary = (stepIndex: number) => {
    const data = allStepsData[`step${stepIndex}`];
    if (!data) return 'No data';
    
    switch (stepIndex) {
      case 1:
        const fullName = [data.firstName, data.middleName, data.lastName].filter(Boolean).join(' ');
        const langs = data.languages?.length || 0;
        return `${fullName || 'No name'}, ${data.city || 'No city'} • ${langs} language${langs !== 1 ? 's' : ''}`;
      
      case 2:
        const eduCount = data.education?.length || 0;
        return `${eduCount} education entr${eduCount === 1 ? 'y' : 'ies'}`;
      
      case 3:
        const workCount = data.workExperience?.length || 0;
        const latestJob = data.workExperience?.[0];
        return `${workCount} role${workCount !== 1 ? 's' : ''}${latestJob ? `, latest: ${latestJob.title}` : ''}`;
      
      case 4:
        return data.title ? `${data.title}${data.specialization ? `, ${data.specialization}` : ''}` : 'No title';
      
      case 5:
        const skillCount = data.skills?.length || 0;
        const serviceCount = data.services?.length || 0;
        return `${skillCount} skill${skillCount !== 1 ? 's' : ''}, ${serviceCount} service${serviceCount !== 1 ? 's' : ''}`;
      
      case 6:
        const certCount = data.certifications?.length || 0;
        return `${certCount} certification${certCount !== 1 ? 's' : ''}`;
      
      case 7:
        const licenseCount = data.licenses?.length || 0;
        return `${licenseCount} license${licenseCount !== 1 ? 's' : ''}`;
      
      case 8:
        const rate = data.hourlyRate ? `$${data.hourlyRate}/hr` : 'No rate';
        const workPrefs = data.workPreferences?.length > 0 ? data.workPreferences.join(', ') : '';
        const availability = data.availability?.length > 0 ? data.availability.join(', ') : '';
        const mode = data.consultingMode || workPrefs || availability || 'No preferences set';
        return `${rate} • ${mode.length > 50 ? mode.substring(0, 50) + '...' : mode}`;
      
      default:
        return 'No data';
    }
  };

  // Get step details for display
  const getStepDetails = (stepIndex: number) => {
    const data = allStepsData[`step${stepIndex}`];
    if (!data) return [];
    
    const details: [string, string][] = [];
    
    switch (stepIndex) {
      case 1: // Personal Details
        if (data.firstName || data.lastName) details.push(['Name', [data.firstName, data.middleName, data.lastName].filter(Boolean).join(' ')]);
        if (data.email) details.push(['Email', data.email]);
        if (data.phone) details.push(['Phone', data.phone]);
        if (data.city || data.province) details.push(['Location', [data.city, data.province].filter(Boolean).join(', ')]);
        if (data.languages?.length > 0) {
          details.push(['Languages', data.languages.map((l: any) => `${l.language} (${l.fluency})`).join(', ')]);
        }
        if (data.website) details.push(['Website', data.website]);
        break;
      
      case 2: // Education
        data.education?.forEach((edu: any, i: number) => {
          details.push([`Education ${i + 1}`, `${edu.degree} in ${edu.field}, ${edu.institution} (${edu.startDate} - ${edu.endDate})`]);
        });
        break;
      
      case 3: // Work Experience
        if (data.experienceLevel) details.push(['Experience Level', data.experienceLevel]);
        data.workExperience?.forEach((work: any, i: number) => {
          details.push([`Role ${i + 1}`, `${work.title} at ${work.company} (${work.startDate} - ${work.endDate || 'Present'})`]);
        });
        break;
      
      case 4: // Bio & Title
        if (data.title) details.push(['Professional Title', data.title]);
        if (data.bio) details.push(['Bio', data.bio.substring(0, 150) + (data.bio.length > 150 ? '...' : '')]);
        if (data.specialization) details.push(['Specialization', data.specialization]);
        if (data.designations?.length > 0) details.push(['Designations', data.designations.join(', ')]);
        break;
      
      case 5: // Skills & Services
        if (data.skills?.length > 0) details.push(['Skills', data.skills.join(', ')]);
        if (data.services?.length > 0) details.push(['Services', data.services.join(', ')]);
        if (data.otherService) details.push(['Other Services', data.otherService]);
        break;
      
      case 6: // Certifications
        data.certifications?.forEach((cert: any, i: number) => {
          details.push([`Certification ${i + 1}`, `${cert.name} by ${cert.issuingOrganization} (${cert.issueDate})`]);
        });
        break;
      
      case 7: // Licenses
        data.licenses?.forEach((license: any, i: number) => {
          details.push([`License ${i + 1}`, `${license.type} #${license.number} (Expires: ${license.expiryDate})`]);
        });
        break;
      
      case 8: // Preferences & Pricing
        if (data.hourlyRate) details.push(['Hourly Rate', `$${data.hourlyRate}/hr`]);
        if (data.consultingMode) details.push(['Consulting Mode', data.consultingMode]);
        if (data.pricingStructure) details.push(['Pricing Structure', data.pricingStructure]);
        if (data.workPreferences?.length > 0) details.push(['Work Preferences', data.workPreferences.join(', ')]);
        if (data.travelPreferences?.length > 0) details.push(['Travel Preferences', data.travelPreferences.join(', ')]);
        if (data.availability?.length > 0) details.push(['Availability', data.availability.join(', ')]);
        if (data.paymentPreferences?.length > 0) details.push(['Payment Preferences', data.paymentPreferences.join(', ')]);
        break;
    }
    
    return details;
  };

  // Navigation handlers
  const handleBack = () => navigate('/onboarding/consultant/step-8');
  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSaving(true);
    try {
      // Save review step to backend
      await onboardingService.saveStep('consultant', 9, {
        reviewData: {
          completed: true,
          reviewedAt: new Date().toISOString(),
          missingSteps: missingSteps
        }
      });
      
      toast.success('Review completed!');
      navigate('/onboarding/consultant/step-10');
    } catch (error) {
      console.error('Failed to save review step:', error);
      toast.error('Failed to save review. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <OnboardingLoader />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <OnboardingStepTabs currentStep={9} completedSteps={[1, 2, 3, 4, 5, 6, 7, 8]} userType="consultant" />
      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 9 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Review your information</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          Everything look good? Review your information below. You can expand each section to make changes before continuing.
        </p>
      </header>
      {/* Warning banner for missing steps */}
      {missingSteps.length > 0 && (
        <Alert variant="destructive" className="max-w-2xl mx-auto mb-4">
          <strong>You have missing information in: {missingSteps.join(', ')}.</strong> Profiles with missing data may be less discoverable.
        </Alert>
      )}
      {/* Main content */}
      <form onSubmit={handleNext} className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-5xl flex flex-col md:flex-row gap-8">
          {/* Accordion summary */}
          <div className="flex-1">
            <Accordion type="single" collapsible value={openPanel} onValueChange={setOpenPanel} className="w-full">
              {STEP_CONFIG.map((step, idx) => (
                <AccordionItem key={step.key} value={step.key}>
                  <AccordionTrigger className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{idx + 1}. {step.label}</span>
                      <span className="text-xs text-gray-500 ml-2">{getStepSummary(idx + 1)}</span>
                    </div>
                    <button
                      type="button"
                      className="ml-2 p-1 rounded hover:bg-gray-100"
                      title="Edit"
                      onClick={e => { e.stopPropagation(); handleEdit(idx); }}
                    >
                      <Pencil className="w-4 h-4 text-gray-500" />
                    </button>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="p-4 bg-gray-50 rounded">
                      {getStepDetails(idx + 1).length === 0 ? (
                        <div className="text-gray-400 text-sm">No data entered for this step.</div>
                      ) : (
                        <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                          {getStepDetails(idx + 1).map(([label, value], i) => (
                            <React.Fragment key={i}>
                              <dt className="font-medium text-gray-700">{label}</dt>
                              <dd className="text-gray-900">{value}</dd>
                            </React.Fragment>
                          ))}
                        </dl>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          {/* Right-side tip card */}
          <div className="hidden md:block w-full max-w-xs">
            <div className="bg-gray-50 border rounded-lg p-6 shadow-sm">
              <div className="font-semibold text-sm mb-2">Pro Tip</div>
              <div className="text-gray-700 text-sm">
                Double-check your information for accuracy. A complete and accurate profile increases your chances of getting noticed by clients!
              </div>
            </div>
          </div>
        </div>
      </form>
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
          type="submit" 
          formAction="submit" 
          formMethod="post" 
          className="bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={handleNext}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save & Continue to Verification'}
        </Button>
      </footer>
    </div>
  );
};

export default Step9Review; 
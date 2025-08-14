import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle, Edit, Building, Users, FileText, Settings, Shield, DollarSign, Calendar, MapPin } from 'lucide-react';
import { onboardingService } from '@/services/onboarding';
import OnboardingLoader from '@/components/OnboardingLoader';
import OnboardingStepTabs from '@/components/OnboardingStepTabs';

// Default data structure
const defaultData = {
  basicInfo: {
    orgName: 'Acme Rehabilitation Services',
    companySize: 'Medium (51–500)',
    industry: ['Healthcare', 'Insurance'],
    website: 'https://www.acme-rehab.com',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    street: '123 Main Street',
    zip: 'M5V 3A8',
    timezone: 'America/Toronto'
  },
  contacts: [
    {
      firstName: 'John',
      lastName: 'Smith',
      jobTitle: 'HR Director',
      email: 'john.smith@acme-rehab.com',
      phone: '+1-416-555-0123',
      preferred: 'email'
    }
  ],
  jobDetails: {
    consultingTypes: ['Vocational Evaluation', 'Case Management'],
    duration: 'Medium (3–6 mo)',
    budgetType: 'Fixed Project',
    budgetAmount: '15000',
    currency: 'CAD',
    workModes: ['Remote', 'Hybrid'],
    expertiseLevel: 'Senior Level'
  },
  description: {
    jobTitle: 'Senior Rehabilitation Consultant for Workers\' Compensation Cases',
    description: 'We need an experienced rehabilitation consultant to handle complex workers\' compensation cases...',
    attachments: ['Project_Brief.pdf', 'Requirements_Doc.docx']
  },
  skills: {
    requiredSkills: ['Vocational Evaluation', 'Case Management', 'Workers Compensation'],
    expertiseLevel: 'Senior Level'
  },
  scope: {
    engagementType: 'Project-based',
    workMode: 'Hybrid',
    projectScope: 'Medium Scope',
    startDate: '2024-02-01',
    endDate: '2024-05-01',
    applicationDeadline: '2024-01-15',
    location: 'Toronto, ON with remote work options'
  },
  budget: {
    budgetStructure: 'Fixed Project Fee',
    budgetAmount: '15000',
    currency: 'CAD',
    paymentTerms: '50% upfront, 50% upon completion',
    ndaRequired: true
  },
  defaults: {
    defaultBudget: '10000',
    defaultCurrency: 'CAD',
    defaultPaymentTerms: 'Net 30 days',
    communicationPreferences: ['Email', 'Video Call'],
    reportingFrequency: 'Bi-weekly',
    ndaRequired: false
  }
};

const Step5Review = () => {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState('');
  const [footerError, setFooterError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewData, setReviewData] = useState(defaultData);

  const handleSaveDraft = async () => {
    setSaving(true);
    setBanner('');
    setFooterError('');
    try {
      await new Promise(res => setTimeout(res, 2000));
      setBanner('Draft saved successfully! You can continue later from your dashboard.');
    } catch {
      setFooterError('There was a problem saving your draft. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    setBanner('');
    setFooterError('');
    try {
      await new Promise(res => setTimeout(res, 1500));
      navigate('/onboarding/organization/step-6');
    } catch {
      setFooterError('There was a problem completing your registration. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        
        // Load data from all steps
        const [step1Data, step2Data, step3aData, step3bData, step4aData, step4bData, step4cData, step4dData] = await Promise.all([
          onboardingService.getStepData(1),
          onboardingService.getStepData(2),
          onboardingService.getStepData('3a'),
          onboardingService.getStepData('3b'),
          onboardingService.getStepData('4a'),
          onboardingService.getStepData('4b'),
          onboardingService.getStepData('4c'),
          onboardingService.getStepData('4d')
        ]);
        
        // Combine all data into review format
        const combinedData = {
          basicInfo: {
            orgName: step1Data?.orgName || step1Data?.companyName || '',
            companySize: step1Data?.companySize || '',
            industry: step1Data?.industry || step1Data?.serviceAreas || [],
            website: step1Data?.website || '',
            country: step1Data?.country || '',
            state: step1Data?.state || '',
            city: step1Data?.city || '',
            street: step1Data?.street || '',
            zip: step1Data?.zip || '',
            timezone: step1Data?.timezone || ''
          },
          contacts: step2Data || [],
          jobDetails: {
            consultingTypes: step3aData?.consultingTypes || [],
            duration: step3aData?.duration || '',
            budgetType: step3aData?.budgetType || '',
            budgetAmount: step3aData?.budgetValue || '',
            currency: step3aData?.currency || 'CAD',
            workModes: step3aData?.workModes || [],
            expertiseLevel: step3aData?.expertiseLevel || ''
          },
          description: {
            jobTitle: step4aData?.jobTitle || '',
            description: step4aData?.description || '',
            attachments: step4aData?.attachments || []
          },
          skills: {
            requiredSkills: step4bData?.requiredSkills || [],
            expertiseLevel: step4bData?.expertiseLevel || ''
          },
          scope: {
            engagementType: step4cData?.engagementType || '',
            workMode: step4cData?.workMode || '',
            projectScope: step4cData?.projectScope || '',
            startDate: step4cData?.startDate || '',
            endDate: step4cData?.endDate || '',
            applicationDeadline: step4cData?.applicationDeadline || '',
            location: step4cData?.location || ''
          },
          budget: {
            budgetStructure: step4dData?.budgetStructure || step4dData?.contractType || '',
            budgetAmount: step4dData?.budgetAmount || step4dData?.budgetMin || '',
            currency: step4dData?.currency || 'CAD',
            paymentTerms: step4dData?.paymentTerms || '',
            ndaRequired: step4dData?.ndaRequired || false
          },
          defaults: {
            defaultBudget: step3bData?.defaultBudget || '',
            defaultCurrency: step3bData?.defaultCurrency || 'CAD',
            defaultPaymentTerms: step3bData?.defaultPaymentTerms || '',
            communicationPreferences: step3bData?.communicationPreferences || [],
            reportingFrequency: step3bData?.reportingFrequency || '',
            ndaRequired: step3bData?.ndaRequired || false
          }
        };
        
        setReviewData(combinedData);
      } catch (error) {
        console.error('Error loading review data:', error);
        setBanner('Failed to load your information. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    loadAllData();
  }, []);

  const handleBack = () => navigate('/onboarding/organization/step-4d');

  const getSectionStatus = (section: string) => {
    // Mock validation - in real app this would check actual data
    return 'complete';
  };

  if (loading) {
    return <OnboardingLoader />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <OnboardingStepTabs 
        userType="organization" 
        currentStep={9} 
        completedSteps={[1, 2, 3, 4, 5, 6, 7, 8]}
      />
      {banner && <div className="bg-green-100 text-green-700 text-center py-2 font-medium">{banner}</div>}

      {/* Header with progress */}
      <header className="w-full px-4 py-6 flex flex-col items-center">
        <div className="text-sm text-gray-500 mb-2">Step 9 of 11</div>
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Review your information</h1>
        <p className="text-gray-600 text-center max-w-2xl mb-4">
          Review all the information you've provided and make any necessary changes before completing your registration.
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg overflow-hidden">

          <div className="p-8 pt-0">
            <Accordion type="single" collapsible className="space-y-4">
              {/* Basic Company Information */}
              <AccordionItem value="basic-info" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <Building className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Company Information</p>
                      <p className="text-sm text-gray-500">{reviewData.basicInfo.orgName} • {reviewData.basicInfo.companySize}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-1'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Organization:</span> {reviewData.basicInfo.orgName}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Company Size:</span> {reviewData.basicInfo.companySize}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Industry:</span> {Array.isArray(reviewData.basicInfo.industry) ? reviewData.basicInfo.industry.join(', ') : reviewData.basicInfo.industry || ''}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Website:</span> {reviewData.basicInfo.website}
                    </div>
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-900">Address:</span> {reviewData.basicInfo.street}, {reviewData.basicInfo.city}, {reviewData.basicInfo.state} {reviewData.basicInfo.zip}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Timezone:</span> {reviewData.basicInfo.timezone}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Contact & Key Personnel */}
              <AccordionItem value="contacts" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Contact & Key Personnel</p>
                      <p className="text-sm text-gray-500">{Array.isArray(reviewData.contacts) ? reviewData.contacts.length : 0} contact{Array.isArray(reviewData.contacts) && reviewData.contacts.length !== 1 ? 's' : ''} added</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-2'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="space-y-3 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    {Array.isArray(reviewData.contacts) && reviewData.contacts.map((contact, index) => (
                      <div key={index} className="rounded-md bg-gray-50 p-3 border border-gray-100">
                        <p className="font-medium text-gray-900">{contact.firstName} {contact.lastName}, {contact.jobTitle}</p>
                        <p className="text-sm text-gray-600">{contact.email} • {contact.phone}</p>
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800 mt-1">
                          Preferred: {contact.preferred}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Service Needs & Project Preferences */}
              <AccordionItem value="job-basics" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Service Needs & Project Preferences</p>
                      <p className="text-sm text-gray-500">{Array.isArray(reviewData.jobDetails.consultingTypes) ? reviewData.jobDetails.consultingTypes.length : 0} service types • {reviewData.jobDetails.budgetAmount} {reviewData.jobDetails.currency}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-3a'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Services:</span> {Array.isArray(reviewData.jobDetails.consultingTypes) ? reviewData.jobDetails.consultingTypes.join(', ') : ''}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Duration:</span> {reviewData.jobDetails.duration}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Budget:</span> {reviewData.jobDetails.budgetAmount} {reviewData.jobDetails.currency} ({reviewData.jobDetails.budgetType})
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Work Mode:</span> {Array.isArray(reviewData.jobDetails.workModes) ? reviewData.jobDetails.workModes.join(', ') : ''}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Expertise Level:</span> {reviewData.jobDetails.expertiseLevel}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Job Description & Attachments */}
              <AccordionItem value="description" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Job Description & Attachments</p>
                      <p className="text-sm text-gray-500">{reviewData.description.jobTitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-4a'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="space-y-3 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Job Title:</span> {reviewData.description.jobTitle}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Description:</span> {reviewData.description.description ? reviewData.description.description.substring(0, 150) + '...' : ''}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Attachments:</span> {Array.isArray(reviewData.description.attachments) ? reviewData.description.attachments.join(', ') : 'None'}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Skills & Expertise */}
              <AccordionItem value="skills" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Skills & Expertise</p>
                      <p className="text-sm text-gray-500">{Array.isArray(reviewData.skills.requiredSkills) ? reviewData.skills.requiredSkills.length : 0} skills • {reviewData.skills.expertiseLevel}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-4b'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="space-y-3 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Required Skills:</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {Array.isArray(reviewData.skills.requiredSkills) && reviewData.skills.requiredSkills.map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs bg-gray-100 text-gray-700">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Expertise Level:</span> {reviewData.skills.expertiseLevel}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Scope & Duration */}
              <AccordionItem value="scope" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Scope & Duration</p>
                      <p className="text-sm text-gray-500">{reviewData.scope.engagementType} • {reviewData.scope.projectScope}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-4c'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Engagement:</span> {reviewData.scope.engagementType}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Work Mode:</span> {reviewData.scope.workMode}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Scope:</span> {reviewData.scope.projectScope}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Timeline:</span> {reviewData.scope.startDate} to {reviewData.scope.endDate}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Deadline:</span> {reviewData.scope.applicationDeadline}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Location:</span> {reviewData.scope.location}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Budget & Terms */}
              <AccordionItem value="budget" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Budget & Terms</p>
                      <p className="text-sm text-gray-500">{reviewData.budget.budgetAmount} {reviewData.budget.currency} • {reviewData.budget.budgetStructure}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-4d'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Structure:</span> {reviewData.budget.budgetStructure}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Amount:</span> {reviewData.budget.budgetAmount} {reviewData.budget.currency}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Payment Terms:</span> {reviewData.budget.paymentTerms}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">NDA Required:</span> {reviewData.budget.ndaRequired ? 'Yes' : 'No'}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>

              {/* Service Defaults */}
              <AccordionItem value="defaults" className="rounded-lg border border-gray-200 bg-white shadow-sm">
                <AccordionTrigger className="px-6 py-4 hover:no-underline flex items-center justify-between w-full text-left">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Service & Collaboration Defaults</p>
                      <p className="text-sm text-gray-500">{reviewData.defaults.defaultBudget} {reviewData.defaults.defaultCurrency} • {reviewData.defaults.reportingFrequency}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); navigate('/onboarding/organization/step-3b'); }} className="text-gray-600 hover:bg-gray-100">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6 pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm text-gray-700 border-t border-gray-100 pt-4">
                    <div>
                      <span className="font-medium text-gray-900">Default Budget:</span> {reviewData.defaults.defaultBudget} {reviewData.defaults.defaultCurrency}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Payment Terms:</span> {reviewData.defaults.defaultPaymentTerms}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Communication:</span> {Array.isArray(reviewData.defaults.communicationPreferences) ? reviewData.defaults.communicationPreferences.join(', ') : ''}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">Reporting:</span> {reviewData.defaults.reportingFrequency}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">NDA Default:</span> {reviewData.defaults.ndaRequired ? 'Required' : 'Optional'}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                disabled={saving}
                className="flex-1 text-gray-700 border-gray-300 hover:bg-gray-100"
              >
                {saving ? 'Saving...' : 'Save Draft & Continue Later'}
              </Button>
              <Button
                onClick={handleComplete}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? 'Processing...' : 'Complete Registration'}
              </Button>
            </div>

            {footerError && <p className="text-red-500 text-center text-sm mt-4">{footerError}</p>}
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
        <span></span>
        <div className="text-sm text-gray-600 font-medium">
          All sections completed <CheckCircle className="w-4 h-4 inline-block ml-1 text-blue-600" />
        </div>
      </footer>
    </div>
  );
};

export default Step5Review; 
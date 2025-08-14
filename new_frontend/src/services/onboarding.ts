import api from './api';

export interface OnboardingStatus {
  onboardingCompleted: boolean;
  onboardingStep: number;
  profileCompletion: number;
  profileData: any;
  userRole: 'consultant' | 'organization';
}

export interface StepData {
  step: number | string;
  data: any;
}

export interface OnboardingResponse {
  success: boolean;
  message: string;
  data: any;
}

class OnboardingService {
  // Get step-specific data from profile
  async getStepData(step: number | string): Promise<any> {
    const status = await this.getStatus();
    const profileData = status.profileData;
    
    if (!profileData) {
      return {};
    }

    if (status.userRole === 'consultant') {
      return this.extractConsultantStepData(step as number, profileData);
    } else {
      return this.extractOrganizationStepData(step, profileData);
    }
  }

  // Extract consultant step data from profile
  private extractConsultantStepData(step: number, profileData: any): any {
    const extractors = {
      1: (data: any) => {
        // Handle name fields - prefer individual fields from both user and profile
        let firstName = data.firstName || data.first_name || '';
        let middleName = data.middleName || data.middle_name || '';
        let lastName = data.lastName || data.last_name || '';
        
        // If individual names are empty but we have full_name, try to split it
        if (!firstName && !lastName && data.full_name) {
          const nameParts = data.full_name.trim().split(/\s+/);
          if (nameParts.length === 1) {
            firstName = nameParts[0];
          } else if (nameParts.length === 2) {
            firstName = nameParts[0];
            lastName = nameParts[1];
          } else if (nameParts.length >= 3) {
            firstName = nameParts[0];
            middleName = nameParts.slice(1, -1).join(' ');
            lastName = nameParts[nameParts.length - 1];
          }
        }
        
        return {
          firstName,
          middleName,
          lastName,
          email: data.email || '',
          phone: data.phone_number || data.phone || data.phoneNumber || '',
          street: data.street || data.street_address || '',
          city: data.city || '',
          province: data.province || '',
          zip: data.zip || data.postal_code || '',
          timeZone: data.timeZone || data.time_zone || '',
          languages: this.parseLanguages(data.languages),
          website: data.website || '',
          avatar: data.avatar ? this.formatAvatarUrl(data.avatar) : null
        };
      },
      2: (data: any) => ({
        education: this.parseEducation(data.education)
      }),
      3: (data: any) => ({
        experienceLevel: data.experience_years ? `${data.experience_years} years` : '',
        workExperience: data.work_experience ? (typeof data.work_experience === 'string' ? JSON.parse(data.work_experience) : data.work_experience) : []
      }),
      4: (data: any) => ({
        title: data.professional_title || data.professionalTitle || '',
        bio: data.bio || '',
        designations: data.designations ? (typeof data.designations === 'string' ? JSON.parse(data.designations) : data.designations) : [],
        regNumbers: (data.reg_numbers || data.regNumbers) ? 
          (typeof (data.reg_numbers || data.regNumbers) === 'string' ? 
            JSON.parse(data.reg_numbers || data.regNumbers) : 
            (data.reg_numbers || data.regNumbers)) : {},
        specialization: data.specialization || ''
      }),
      5: (data: any) => ({
        skills: data.skills ? (typeof data.skills === 'string' ? JSON.parse(data.skills) : data.skills) : 
                (data.expertise_areas ? data.expertise_areas.split(', ').map((s: string) => s.trim()) : []),
        services: data.services ? (typeof data.services === 'string' ? JSON.parse(data.services) : data.services) : [],
        otherService: data.other_service || data.otherService || ''
      }),
      6: (data: any) => ({
        certifications: data.certifications ? (typeof data.certifications === 'string' ? JSON.parse(data.certifications) : data.certifications) : []
      }),
      7: (data: any) => ({
        licenses: data.licenses ? (typeof data.licenses === 'string' ? JSON.parse(data.licenses) : data.licenses) : []
      }),
      8: (data: any) => {
        console.log('=== STEP 8 EXTRACTOR DEBUG ===');
        console.log('Raw data received:', data);
        console.log('work_preferences:', data.work_preferences);
        console.log('travel_preferences:', data.travel_preferences);
        console.log('availability:', data.availability);
        console.log('hourly_rate:', data.hourly_rate);
        
        const result = {
          workPreferences: data.work_preferences ? (typeof data.work_preferences === 'string' ? JSON.parse(data.work_preferences) : data.work_preferences) : [],
          travelPreferences: data.travel_preferences ? (typeof data.travel_preferences === 'string' ? JSON.parse(data.travel_preferences) : data.travel_preferences) : [],
          consultingMode: data.consulting_mode || '',
          pricingStructure: data.pricing_structure || '',
          hourlyRate: data.hourly_rate || '',
          availability: data.availability ? (typeof data.availability === 'string' ? JSON.parse(data.availability) : data.availability) : [],
          paymentPreferences: data.payment_preferences ? (typeof data.payment_preferences === 'string' ? JSON.parse(data.payment_preferences) : data.payment_preferences) : []
        };
        
        console.log('Extracted result:', result);
        console.log('=== END STEP 8 EXTRACTOR DEBUG ===');
        return result;
      },
      9: (data: any) => ({
        reviewData: data.review_data ? JSON.parse(data.review_data) : {}
      }),
      10: (data: any) => ({
        verificationStatus: data.verification_status || 'pending',
        verificationData: data.verification_data ? JSON.parse(data.verification_data) : {}
      }),
      11: (data: any) => ({
        termsAgreed: data.terms_agreed || false,
        privacyAgreed: data.privacy_agreed || false
      })
    };

    return extractors[step as keyof typeof extractors]?.(profileData) || {};
  }

  // Utility method to format avatar URL
  private formatAvatarUrl(avatar: string): string {
    if (!avatar) return '';
    
    // If it's already a full URL, return as is
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      return avatar;
    }
    
    // If it's a relative path, construct full URL
    if (avatar.startsWith('/uploads/')) {
      return `http://localhost:5000${avatar}`;
    }
    
    // If it's just a filename, construct full path
    return `http://localhost:5000/uploads/avatars/${avatar}`;
  }

  // Helper method to parse education from different formats
  private parseEducation(educationData: any): any[] {
    // If it's null, undefined, or empty, return empty array
    if (!educationData) {
      return [];
    }
    
    // If it's already an array, return as is
    if (Array.isArray(educationData)) {
      return educationData;
    }
    
    // If it's a string, try to parse it as JSON
    if (typeof educationData === 'string') {
      // Check if it looks like a JSON array
      if (educationData.trim().startsWith('[')) {
        try {
          const parsed = JSON.parse(educationData);
          return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
          return [];
        }
      } else {
        // If it's not a JSON array, treat as single education entry (legacy text format)
        return [{ degree: educationData, institution: '', year: '' }];
      }
    }
    
    return [];
  }

  // Helper method to parse languages from different formats
  private parseLanguages(languagesData: any): { language: string; fluency: string }[] {
    // If it's null, undefined, or empty, return empty array
    if (!languagesData) {
      return [];
    }
    
    // If it's already an array, process it directly
    if (Array.isArray(languagesData)) {
      // If it's an array of strings, convert to objects with default fluency
      if (languagesData.length > 0 && typeof languagesData[0] === 'string') {
        return languagesData.map(lang => ({ language: lang, fluency: 'Fluent' }));
      }
      
      // If it's already an array of objects, return as is
      if (languagesData.length > 0 && typeof languagesData[0] === 'object') {
        return languagesData.map(lang => ({
          language: lang.language || lang.name || String(lang),
          fluency: lang.fluency || lang.level || 'Fluent'
        }));
      }
      
      return languagesData;
    }
    
    // If it's a string, try to parse it as JSON
    if (typeof languagesData === 'string') {
      try {
        const parsed = JSON.parse(languagesData);
        return this.parseLanguages(parsed); // Recursive call with parsed data
      } catch (error) {
        // If it's not valid JSON, treat as single language
        return [{ language: languagesData, fluency: 'Fluent' }];
      }
    }
    
    return [];
  }

  // Extract organization step data from profile
  private extractOrganizationStepData(step: number | string, profileData: any): any {
    const extractors = {
      1: (data: any) => {
        console.log('=== ORGANIZATION STEP 1 DATA EXTRACTION DEBUG ===');
        console.log('Raw profileData received:', data);
        console.log('company_name:', data.company_name);
        console.log('company_size:', data.company_size);
        console.log('industry:', data.industry);
        console.log('website_url:', data.website_url);
        console.log('website:', data.website);
        console.log('consulting_type:', data.consulting_type);
        console.log('office_locations:', data.office_locations);
        console.log('logo_url:', data.logo_url);
        
        // Parse location data if it exists
        let locationData = {};
        if (data.office_locations) {
          try {
            locationData = typeof data.office_locations === 'string' ? JSON.parse(data.office_locations) : data.office_locations;
            console.log('Parsed locationData:', locationData);
          } catch (error) {
            console.error('Error parsing office_locations:', error);
            locationData = {};
          }
        }
        
        // Parse service areas/consulting type
        let serviceAreas = [];
        if (data.consulting_type) {
          try {
            serviceAreas = typeof data.consulting_type === 'string' ? JSON.parse(data.consulting_type) : data.consulting_type;
            console.log('Parsed serviceAreas:', serviceAreas);
          } catch (error) {
            console.error('Error parsing consulting_type:', error);
            serviceAreas = [];
          }
        }
        
        const result = {
          // Basic organization info - map to frontend field names
          orgName: data.company_name || '',
          companyName: data.company_name || '',
          companySize: data.company_size || '',
          industry: data.industry || '',
          website: data.website_url || data.website || '', // Fix: use website_url first, then website
          description: data.description || '',
          
          // Service areas
          serviceAreas: serviceAreas,
          
          // Address fields from parsed location data
          country: locationData.country || '',
          state: locationData.state || '',
          city: locationData.city || '',
          street: locationData.street || '',
          zip: locationData.zip || '',
          timezone: locationData.timezone || '',
          
          // Legacy locations field
          locations: data.office_locations ? (typeof data.office_locations === 'string' ? JSON.parse(data.office_locations) : data.office_locations) : [],
          
          // Logo
          logoUrl: data.logo_url || ''
        };
        
        console.log('Final extracted result for Step 1:', result);
        console.log('=== END ORGANIZATION STEP 1 DATA EXTRACTION DEBUG ===');
        return result;
      },
      2: (data: any) => {
        console.log('=== ORGANIZATION STEP 2 DATA EXTRACTION DEBUG ===');
        console.log('Raw profileData received:', data);
        console.log('contacts field:', data.contacts);
        console.log('contact_person:', data.contact_person);
        console.log('contact_email:', data.contact_email);
        
        // First, check if we have the new contacts field as JSON string
        if (data.contacts && typeof data.contacts === 'string') {
          try {
            const parsedContacts = JSON.parse(data.contacts);
            if (Array.isArray(parsedContacts)) {
              console.log('Parsed contacts from JSON string:', parsedContacts.length, 'contacts');
              return parsedContacts;
            }
          } catch (error) {
            console.error('Error parsing contacts JSON:', error);
          }
        }
        
        // If contacts is already an array, use it directly
        if (data.contacts && Array.isArray(data.contacts)) {
          console.log('Using contacts array directly:', data.contacts.length, 'contacts');
          return data.contacts;
        }
        
        // Legacy support: if we have single contact fields, convert to array
        if (data.contact_person || data.contact_email) {
          console.log('Converting legacy contact fields to array format');
          const legacyContact = {
            id: '1',
            firstName: data.contact_person ? data.contact_person.split(' ')[0] || '' : '',
            lastName: data.contact_person ? data.contact_person.split(' ').slice(1).join(' ') || '' : '',
            jobTitle: data.contact_title || data.job_title || '',
            email: data.contact_email || '',
            phone: data.phone || data.contact_phone || '',
            preferred: data.preferred_communication || 'email'
          };
          return [legacyContact];
        }
        
        // Return empty array if no contact data
        console.log('No contact data found, returning empty array');
        console.log('=== END ORGANIZATION STEP 2 DATA EXTRACTION DEBUG ===');
        return [];
      },
      '3a': (data: any) => {
        console.log('=== ORGANIZATION STEP 3A DATA EXTRACTION DEBUG ===');
        console.log('Raw profileData received:', data);
        console.log('consulting_types_3a field:', data.consulting_types_3a);

        let consultingTypes = [];
        if (data.consulting_types_3a) {
          try {
            consultingTypes = JSON.parse(data.consulting_types_3a);
            console.log('Parsed consultingTypes from JSON:', consultingTypes.length, 'types');
          } catch (error) {
            console.error('Error parsing consulting_types_3a JSON:', error);
          }
        }

        let workModes = [];
        if (data.work_mode_preferences) {
          try {
            workModes = JSON.parse(data.work_mode_preferences);
            console.log('Parsed workModes from JSON:', workModes.length, 'modes');
          } catch (error) {
            console.error('Error parsing work_mode_preferences JSON:', error);
          }
        }

        const result = {
          consultingTypes,
          workModes,
          duration: data.engagement_duration || '',
          budgetType: data.budget_type || '',
          budgetValue: data.budget_amount || '',
          currency: data.budget_currency || 'CAD',
          expertiseLevel: data.required_expertise_level || '',
        };
        
        console.log('Final extracted result for Step 3a:', result);
        console.log('=== END ORGANIZATION STEP 3A DATA EXTRACTION DEBUG ===');
        return result;
      },
      '3b': (data: any) => {
        console.log('=== ORGANIZATION STEP 3B DATA EXTRACTION DEBUG ===');
        console.log('Raw profileData received:', data);
        console.log('communication_preferences:', data.communication_preferences);

        let communicationPreferences = [];
        if (data.communication_preferences) {
          try {
            communicationPreferences = JSON.parse(data.communication_preferences);
            console.log('Parsed communicationPreferences from JSON:', communicationPreferences.length, 'methods');
          } catch (error) {
            console.error('Error parsing communication_preferences JSON:', error);
          }
        }

        let notificationPreferences = {};
        if (data.notification_preferences) {
          try {
            notificationPreferences = JSON.parse(data.notification_preferences);
            console.log('Parsed notificationPreferences from JSON:', Object.keys(notificationPreferences).length, 'preferences');
          } catch (error) {
            console.error('Error parsing notification_preferences JSON:', error);
          }
        }

        return {
          communicationPreferences,
          reportingFrequency: data.reporting_frequency || '',
          customReportingSchedule: data.custom_reporting_schedule || '',
          ndaRequired: data.nda_required || false,
          ndaTemplate: data.nda_template || '',
          contractTemplate: data.contract_template || '',
          notifications: notificationPreferences,
          defaultBudget: data.budget_amount || '',
          defaultCurrency: data.budget_currency || 'CAD',
          defaultPaymentTerms: data.payment_terms || '',
        };
      },
      '4a': (data: any) => {
        console.log('=== ORGANIZATION STEP 4A DATA EXTRACTION DEBUG ===');
        console.log('Raw profileData received:', data);
        console.log('job_title:', data.job_title);
        console.log('job_description:', data.job_description);
        console.log('attachments (correct field):', data.attachments);
        console.log('Type of attachments:', typeof data.attachments);
        console.log('job_attachments (old field):', data.job_attachments);
        console.log('Type of job_attachments:', typeof data.job_attachments);
        
        let attachments = [];
        if (data.attachments) {
          try {
            if (typeof data.attachments === 'string') {
              attachments = JSON.parse(data.attachments);
              console.log('Parsed attachments from JSON string:', attachments.length, 'files');
            } else if (Array.isArray(data.attachments)) {
              attachments = data.attachments;
              console.log('Using attachments array directly:', attachments.length, 'files');
            }
          } catch (error) {
            console.error('Error parsing attachments:', error);
            attachments = [];
          }
        }
        
        const result = {
          jobTitle: data.job_title || '',
          description: data.job_description || '',
          attachments: attachments
        };
        
        console.log('Final extracted result for Step 4a:', result);
        console.log('=== END ORGANIZATION STEP 4A DATA EXTRACTION DEBUG ===');
        return result;
      },
      '4b': (data: any) => ({
        requiredSkills: data.required_skills ? JSON.parse(data.required_skills) : [],
        expertiseLevel: data.required_expertise_level || '',
        niceToHaveSkills: data.nice_to_have_skills ? JSON.parse(data.nice_to_have_skills) : []
      }),
      '4c': (data: any) => ({
        projectScope: data.project_scope || '',
        projectDuration: data.project_duration || '',
        startDate: data.start_date || '',
        endDate: data.end_date || '',
        timeCommitment: data.time_commitment || '',
        teamSize: data.team_size || ''
      }),
      '4d': (data: any) => {
        console.log('=== STEP 4D DATA EXTRACTION DEBUG ===');
        console.log('Raw data received:', data);
        console.log('budget_min:', data.budget_min);
        console.log('budget_max:', data.budget_max);
        console.log('payment_terms:', data.payment_terms);
        console.log('contract_type:', data.contract_type);
        console.log('budget_details:', data.budget_details);
        
        // Parse budget_details if it exists
        let budgetDetails = {};
        if (data.budget_details) {
          try {
            budgetDetails = typeof data.budget_details === 'string' ? JSON.parse(data.budget_details) : data.budget_details;
            console.log('Parsed budget_details:', budgetDetails);
          } catch (error) {
            console.error('Error parsing budget_details:', error);
          }
        }
        
        const result = {
          budgetMin: data.budget_min || '',
          budgetMax: data.budget_max || '',
          paymentTerms: data.payment_terms || '',
          contractType: data.contract_type || '',
          // Additional fields from budget_details
          budgetStructure: budgetDetails.budgetStructure || data.budgetStructure || '',
          budgetAmount: budgetDetails.budgetAmount || data.budgetAmount || '',
          currency: budgetDetails.currency || data.currency || 'CAD',
          ndaRequired: budgetDetails.ndaRequired !== undefined ? budgetDetails.ndaRequired : false,
          additionalTerms: budgetDetails.additionalTerms || ''
        };
        
        console.log('Extracted result:', result);
        console.log('=== END STEP 4D DATA EXTRACTION DEBUG ===');
        return result;
      },
      5: (data: any) => ({
        reviewData: data.review_data ? JSON.parse(data.review_data) : {}
      }),
      6: (data: any) => ({
        verificationStatus: data.verification_status || 'pending',
        verificationData: data.verification_data ? JSON.parse(data.verification_data) : {}
      }),
      7: (data: any) => ({
        termsAgreed: data.terms_agreed || false,
        privacyAgreed: data.privacy_agreed || false
      })
    };

    return extractors[step as keyof typeof extractors]?.(profileData) || {};
  }

  // Get current onboarding status
  async getStatus(): Promise<OnboardingStatus> {
    // Add cache busting parameter
    const response = await api.get(`/onboarding/status?t=${Date.now()}`);
    console.log('OnboardingService.getStatus: Full API response:', response.data);
    console.log('OnboardingService.getStatus: ProfileData:', response.data.data?.profileData);
    if (response.data.data?.profileData) {
      console.log('OnboardingService.getStatus: Step 4 fields from API:');
      console.log('  - professional_title:', response.data.data.profileData.professional_title);
      console.log('  - professionalTitle:', response.data.data.profileData.professionalTitle);
      console.log('  - designations:', response.data.data.profileData.designations);
      console.log('  - regNumbers:', response.data.data.profileData.regNumbers);
      console.log('  - reg_numbers:', response.data.data.profileData.reg_numbers);
      console.log('  - bio:', response.data.data.profileData.bio);
    }
    return response.data.data;
  }

  // Save consultant step data
  async saveConsultantStep(stepData: StepData): Promise<OnboardingResponse> {
    const response = await api.post('/onboarding/consultant/step', stepData);
    return response.data;
  }

  // Save organization step data
  async saveOrganizationStep(stepData: StepData): Promise<OnboardingResponse> {
    const response = await api.post('/onboarding/organization/step', stepData);
    return response.data;
  }

  // Complete onboarding
  async complete(): Promise<OnboardingResponse> {
    const response = await api.post('/onboarding/complete');
    return response.data;
  }

  // Skip onboarding
  async skip(): Promise<OnboardingResponse> {
    const response = await api.post('/onboarding/skip');
    return response.data;
  }

  // Reset onboarding (for testing)
  async reset(): Promise<OnboardingResponse> {
    const response = await api.post('/onboarding/reset');
    return response.data;
  }

  // Update onboarding status (existing endpoint)
  async updateStatus(completed: boolean, step?: number): Promise<OnboardingResponse> {
    const response = await api.put('/auth/onboarding', { completed, step });
    return response.data;
  }

  // Utility functions for form data formatting
  formatConsultantStepData(step: number, formData: any) {
    const stepFormatters = {
      1: (data: any) => ({
        firstName: data.firstName,
        middleName: data.middleName,
        lastName: data.lastName,
        fullName: data.fullName || `${data.firstName || ''} ${data.middleName || ''} ${data.lastName || ''}`.replace(/\s+/g, ' ').trim(),
        email: data.email,
        phone: data.phone,
        street: data.street,
        city: data.city,
        province: data.province,
        zip: data.zip,
        timeZone: data.timeZone,
        location: data.location,
        languages: data.languages || [],
        website: data.website,
        avatar: data.avatar || data.avatarUrl
      }),
      2: (data: any) => ({
        education: data.education || []
      }),
      3: (data: any) => ({
        experienceLevel: data.experienceLevel,
        workExperience: data.workExperience || data.experience || []
      }),
      4: (data: any) => ({
        professionalTitle: data.professionalTitle || data.title,
        bio: data.bio,
        designations: data.designations || [],
        regNumbers: data.regNumbers || {},
        specialization: data.specialization
      }),
      5: (data: any) => ({
        skills: data.skills || [],
        services: data.services || [],
        otherService: data.otherService || ''
      }),
      6: (data: any) => ({
        certifications: data.certifications || []
      }),
      7: (data: any) => ({
        licenses: data.licenses || []
      }),
      8: (data: any) => ({
        workPreferences: data.workPreferences || [],
        travelPreferences: data.travelPreferences || [],
        availability: data.availability || [],
        consultingMode: data.consultingMode,
        pricingStructure: data.pricingStructure,
        hourlyRate: data.hourlyRate,
        paymentPreferences: data.paymentPreferences || []
      }),
      9: (data: any) => ({
        reviewData: data.reviewData || { completed: true, reviewedAt: new Date().toISOString() }
      }),
      10: (data: any) => ({
        verificationStatus: data.verificationStatus || 'pending',
        verificationData: data.verificationData || {}
      }),
      11: (data: any) => ({
        termsAgreed: data.termsAgreed || false,
        privacyAgreed: data.privacyAgreed || false
      })
    };

    return stepFormatters[step as keyof typeof stepFormatters]?.(formData) || formData;
  }

  formatOrganizationStepData(step: number | string, formData: any) {
    const stepFormatters = {
      1: (data: any) => ({
        // Support both field names
        orgName: data.orgName || data.companyName,
        companyName: data.orgName || data.companyName,
        companySize: data.companySize,
        industry: data.industry,
        website: data.website,
        serviceAreas: data.serviceAreas || [],
        // Location fields
        country: data.country,
        state: data.state,
        city: data.city,
        street: data.street,
        zip: data.zip,
        timezone: data.timezone,
        // Logo
        logoUrl: data.logoUrl,
        // Legacy support
        locations: data.locations || [],
        description: data.description
      }),
      2: (data: any) => {
        // For step 2, data should be an array of contacts
        // If it's already an array, use it directly
        if (Array.isArray(data)) {
          return { contacts: data };
        }
        
        // If it's a single contact object (legacy format), convert to array
        return {
          contacts: data.contacts || [],
          // Legacy single contact fields (kept for backward compatibility)
          contactPerson: data.contactPerson,
          contactEmail: data.contactEmail,
          phone: data.phone,
          preferredCommunication: data.preferredCommunication
        };
      },
      '3a': (data: any) => ({
        consultingTypes: data.consultingTypes || [],
        workModes: data.workModes || [],
        duration: data.duration || '',
        budgetType: data.budgetType || '',
        budgetValue: data.budgetValue || '',
        currency: data.currency || 'CAD',
        expertiseLevel: data.expertiseLevel || ''
      }),
      '3b': (data: any) => ({
        defaultBudget: data.defaultBudget,
        defaultCurrency: data.defaultCurrency,
        defaultPaymentTerms: data.defaultPaymentTerms,
        communicationPreferences: data.communicationPreferences || [],
        reportingFrequency: data.reportingFrequency,
        customReportingSchedule: data.customReportingSchedule,
        ndaRequired: data.ndaRequired,
        ndaTemplate: data.ndaTemplate,
        contractTemplate: data.contractTemplate,
        autoApprove: data.autoApprove,
        approvalThreshold: data.approvalThreshold,
        notifications: data.notifications || {},
        // Legacy fields
        defaultDuration: data.defaultDuration,
        defaultRequirements: data.defaultRequirements || []
      }),
      '4a': (data: any) => ({
        jobTitle: data.jobTitle,
        description: data.description,
        attachments: data.attachments || []
      }),
      '4b': (data: any) => ({
        requiredSkills: data.requiredSkills || [],
        expertiseLevel: data.expertiseLevel,
        niceToHaveSkills: data.niceToHaveSkills || []
      }),
      '4c': (data: any) => ({
        projectScope: data.projectScope,
        projectDuration: data.projectDuration,
        startDate: data.startDate,
        endDate: data.endDate,
        timeCommitment: data.timeCommitment,
        teamSize: data.teamSize
      }),
      '4d': (data: any) => ({
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        paymentTerms: data.paymentTerms,
        contractType: data.contractType,
        budgetStructure: data.budgetStructure,
        budgetAmount: data.budgetAmount,
        currency: data.currency,
        ndaRequired: data.ndaRequired,
        additionalTerms: data.additionalTerms
      }),
      5: (data: any) => ({
        reviewData: data.reviewData || { completed: true, reviewedAt: new Date().toISOString() }
      }),
      6: (data: any) => ({
        verificationStatus: data.verificationStatus || 'pending',
        verificationData: data.verificationData || {}
      }),
      7: (data: any) => ({
        termsAgreed: data.termsAgreed || false,
        privacyAgreed: data.privacyAgreed || false
      }),
      // Legacy support for numeric step 3 and 4
      3: (data: any) => ({
        consultingTypes: data.consultingTypes || [],
        workModes: data.workModes || [],
        defaultBudget: data.defaultBudget,
        defaultDuration: data.defaultDuration
      }),
      4: (data: any) => ({
        expertiseLevel: data.expertiseLevel,
        jobDetails: data.jobDetails || {}
      })
    };

    return stepFormatters[step as keyof typeof stepFormatters]?.(formData) || formData;
  }

  // Specific methods for Step 3a and 3b data
  async getStep3aData(): Promise<any> {
    return this.getStepData('3a');
  }

  async getStep3bData(): Promise<any> {
    return this.getStepData('3b');
  }

  async saveStep3aData(formData: any): Promise<OnboardingResponse> {
    return this.saveStep('organization', '3a', formData);
  }

  async saveStep3bData(formData: any): Promise<OnboardingResponse> {
    return this.saveStep('organization', '3b', formData);
  }

  // Save step with proper formatting
  async saveStep(userRole: 'consultant' | 'organization', step: number | string, formData: any): Promise<OnboardingResponse> {
    const stepData: StepData = {
      step: step,
      data: userRole === 'consultant' 
        ? this.formatConsultantStepData(step as number, formData)
        : this.formatOrganizationStepData(step, formData)
    };

    return userRole === 'consultant' 
      ? this.saveConsultantStep(stepData)
      : this.saveOrganizationStep(stepData);
  }
}

export const onboardingService = new OnboardingService();
export default onboardingService;

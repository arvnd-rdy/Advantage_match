const { User, ConsultantProfile, OrganizationProfile } = require('../models');
const { Op } = require('sequelize');

// Get missing fields for profile completion
function getMissingFields(user, profile) {
  if (!profile) return ['Profile not created'];
  
  const missingFields = [];
  
  // Check user fields
  if (!user.first_name) missingFields.push('First Name');
  if (!user.last_name && !user.organization_name) missingFields.push('Last Name/Organization Name');
  if (!user.email) missingFields.push('Email');
  if (!user.phone) missingFields.push('Phone Number');
  
  const requiredFields = user.role === 'consultant' ? [
    { field: 'location', label: 'Location' },
    { field: 'bio', label: 'Bio' },
    { field: 'professional_title', label: 'Professional Title' },
    { field: 'skills', label: 'Skills' },
    { field: 'languages', label: 'Languages' },
    { field: 'experience_years', label: 'Experience' },
    { field: 'education', label: 'Education' },
    { field: 'certifications', label: 'Certifications' },
    { field: 'hourly_rate', label: 'Hourly Rate' },
    { field: 'availability', label: 'Availability' },
    { field: 'work_preferences', label: 'Work Preferences' },
    { field: 'terms_agreed', label: 'Terms Agreement' },
    { field: 'privacy_agreed', label: 'Privacy Agreement' }
  ] : [
    { field: 'headquarters', label: 'Headquarters' },
    { field: 'description', label: 'Description' },
    { field: 'industry', label: 'Industry' },
    { field: 'companySize', label: 'Company Size' },
    { field: 'website', label: 'Website' },
    { field: 'teamSize', label: 'Team Size' },
    { field: 'consultantPreferences', label: 'Consultant Preferences' }
  ];
  
  requiredFields.forEach(({ field, label }) => {
    const value = profile[field];
    if (!value || value === '' || value === '[]' || value === '{}') {
      missingFields.push(label);
    }
  });
  
  return missingFields;
}

// Calculate profile completion percentage
function calculateProfileCompletion(user, profile) {
  if (!profile) return 0;
  
  const totalRequiredFields = 14; // Updated total for consultant
  let filledFields = 0;
  
  console.log('=== PROFILE COMPLETION CALCULATION ===');
  console.log('Total required fields:', totalRequiredFields);
  
  // Check user fields (3 fields)
  if (user.first_name) { filledFields++; console.log('✓ First name'); }
  if (user.last_name || user.organization_name) { filledFields++; console.log('✓ Last name/Org name'); }
  if (user.email) { filledFields++; console.log('✓ Email'); }
  
  // Check profile fields mapped correctly (11 fields)
  // Phone (from user.phone, not profile.phone)
  if (user.phone) { filledFields++; console.log('✓ Phone'); }
  
  // Location
  if (profile.location) { filledFields++; console.log('✓ Location'); }
  
  // Bio
  if (profile.bio) { filledFields++; console.log('✓ Bio'); }
  
  // Headline (could be professional_title or title)
  if (profile.professional_title || profile.title) { filledFields++; console.log('✓ Professional title'); }
  
  // Skills (could be expertise_areas or skills)
  if (profile.skills || profile.expertise_areas) { filledFields++; console.log('✓ Skills'); }
  
  // Languages
  if (profile.languages && profile.languages !== '' && profile.languages !== '[]') { filledFields++; console.log('✓ Languages'); }
  
  // Experience (could be experience_years or experience)
  if (profile.experience_years || profile.experience) { filledFields++; console.log('✓ Experience'); }
  
  // Education
  if (profile.education && profile.education !== '' && profile.education !== '[]') { filledFields++; console.log('✓ Education'); }
  
  // Certifications
  if (profile.certifications && profile.certifications !== '' && profile.certifications !== '[]') { filledFields++; console.log('✓ Certifications'); }
  
  // Rate (hourly_rate)
  if (profile.hourly_rate) { filledFields++; console.log('✓ Hourly rate'); }
  
  // Availability (availability_status or availability)
  if (profile.availability_status || profile.availability) { filledFields++; console.log('✓ Availability'); }
  
  // Work Preferences (work_preferences)
  if (profile.work_preferences) { filledFields++; console.log('✓ Work preferences'); }
  
  // Terms and Privacy agreement (for step 11)
  if (profile.terms_agreed && profile.privacy_agreed) { filledFields++; console.log('✓ Terms and privacy agreed'); }
  
  console.log('Filled fields:', filledFields, 'out of', totalRequiredFields);
  console.log('Completion percentage:', Math.round((filledFields / totalRequiredFields) * 100));
  console.log('=== END PROFILE COMPLETION CALCULATION ===');
  
  return Math.round((filledFields / totalRequiredFields) * 100);
}

// Get onboarding status
exports.getOnboardingStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get profile
    let profile = null;
    if (user.role === 'consultant') {
      // Try to get a profile with actual data first (non-null bio)
      profile = await ConsultantProfile.findOne({ 
        where: { 
          user_id: userId,
          bio: { [Op.ne]: null }
        },
        order: [['id', 'ASC']]
      });
      
      // If no profile with bio found, get any profile for this user
      if (!profile) {
        profile = await ConsultantProfile.findOne({ 
          where: { user_id: userId }, 
          order: [['id', 'ASC']]
        });
      }
    } else {
      profile = await OrganizationProfile.findOne({ where: { user_id: userId } });
    }

    const profileCompletion = calculateProfileCompletion(user, profile);

    // DEBUG: Log raw profile record from database
    console.log('=== ONBOARDING DEBUG - RAW PROFILE DATA ===');
    console.log('User ID:', userId);
    console.log('User Role:', user.role);
    console.log('Profile exists:', !!profile);
    if (profile) {
      console.log('Profile ID:', profile.id);
      console.log('Profile dataValues:', JSON.stringify(profile.dataValues, null, 2));
      console.log('Raw designations field:', profile.designations);
      console.log('Raw regNumbers field:', profile.regNumbers);
      console.log('Raw reg_numbers field (if exists):', profile.reg_numbers);
      console.log('Designations type:', typeof profile.designations);
      console.log('RegNumbers type:', typeof profile.regNumbers);
    }
    console.log('=== END RAW PROFILE DATA ===');

    // Combine user and profile data for frontend
    let profileData = {};
    if (profile && user.role === 'organization') {
      // Organization profile data mapping
      profileData = {
        // Basic organization info
        company_name: profile.company_name,
        company_size: profile.company_size,
        industry: profile.industry,
        website_url: profile.website_url,
        website: profile.website_url,
        description: profile.description,
        consulting_type: profile.consulting_type,
        office_locations: profile.office_locations,
        logo_url: profile.logo_url,
        
        // Contact info
        contact_person: profile.contact_person,
        contact_email: profile.contact_email,
        contact_phone: profile.phone,
        phone: profile.phone,
        preferred_communication: profile.preferred_communication,
        
        // Job details
        job_title: profile.job_title,
        job_description: profile.job_description,
        department: profile.department,
        location: profile.location,
        job_type: profile.job_type,
        
        // Requirements
        required_skills: profile.required_skills,
        nice_to_have_skills: profile.nice_to_have_skills,
        required_expertise_level: profile.required_expertise_level,
        
        // Project details
        project_scope: profile.project_scope,
        project_duration: profile.project_duration,
        start_date: profile.start_date,
        end_date: profile.end_date,
        time_commitment: profile.time_commitment,
        team_size: profile.team_size,
        
        // Budget
        budget_min: profile.budget_min,
        budget_max: profile.budget_max,
        budget_range: profile.budget_range,
        payment_terms: profile.payment_terms,
        contract_type: profile.contract_type,
        budget_details: profile.budget_details,
        
        // Other fields
        review_data: profile.review_data,
        verification_status: profile.verification_status,
        verification_data: profile.verification_data,
        terms_agreed: profile.terms_agreed,
        privacy_agreed: profile.privacy_agreed,
        profile_completion_percentage: profile.profile_completion_percentage,
        
        // User data
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        phone_number: user.phone_number,
        
        // Step 3a fields
        consulting_types_3a: profile.consulting_types_3a,
        engagement_duration_3a: profile.engagement_duration_3a,
        work_mode_preferences: profile.work_mode_preferences,
        expertise_level_required: profile.expertise_level_required,
        budget_currency: profile.budget_currency,
        budget_amount: profile.budget_amount,
        budget_type: profile.budget_type,
        engagement_duration: profile.engagement_duration,
        
        // Step 3b fields
        communication_preferences: profile.communication_preferences,
        reporting_frequency: profile.reporting_frequency,
        nda_required: profile.nda_required,
        nda_template: profile.nda_template,
        contract_template: profile.contract_template,
        invoice_frequency: profile.invoice_frequency,
        payment_net_terms: profile.payment_net_terms,
        notification_preferences: profile.notification_preferences,
        
        // New contacts field
        contacts: profile.contacts ? (typeof profile.contacts === 'string' ? JSON.parse(profile.contacts) : profile.contacts) : [],
        
        // Step 4a fields - Attachments
        attachments: profile.attachments ? (typeof profile.attachments === 'string' ? JSON.parse(profile.attachments) : profile.attachments) : []
      };
    } else if (profile) {
      // Don't spread profile.dataValues to avoid conflicts, manually map needed fields
      profileData = {
        // Step 1 Personal Details - Map database fields to frontend expected names
        first_name: user.first_name || profile.first_name,
        last_name: user.last_name || profile.last_name,
        firstName: user.first_name || profile.first_name,
        lastName: user.last_name || profile.last_name,
        middleName: profile.middle_name,
        email: user.email,
        phone_number: user.phone,
        phone: user.phone,
        phoneNumber: user.phone,
        street: profile.street_address,
        city: profile.city,
        province: profile.province,
        zip: profile.postal_code,
        timeZone: profile.time_zone || profile.timezone,
        languages: profile.languages ? (typeof profile.languages === 'string' ? JSON.parse(profile.languages) : profile.languages) : [],
        website: profile.website,
        avatar: profile.avatar,
        avatarUrl: profile.avatar,
        dateOfBirth: profile.date_of_birth,
        location: profile.location,
        address: profile.address ? (typeof profile.address === 'string' ? JSON.parse(profile.address) : profile.address) : null,
        
        // Step 4 fields - Map database fields to frontend expected names
        professionalTitle: profile.professional_title || profile.title,
        professional_title: profile.professional_title || profile.title,
        profileSummary: profile.profile_summary,
        bio: profile.bio,
        specialization: profile.specialization,
        designations: (() => {
          try {
            console.log('Raw designations from DB:', profile.designations);
            if (!profile.designations) return [];
            if (typeof profile.designations === 'string') {
              const parsed = JSON.parse(profile.designations);
              console.log('Parsed designations:', parsed);
              return parsed;
            }
            return profile.designations;
          } catch (error) {
            console.error('Error parsing designations:', error, profile.designations);
            return [];
          }
        })(),
        regNumbers: (() => {
          try {
            console.log('Raw regNumbers from DB:', profile.regNumbers);
            if (!profile.regNumbers) return {};
            if (typeof profile.regNumbers === 'string') {
              const parsed = JSON.parse(profile.regNumbers);
              console.log('Parsed regNumbers:', parsed);
              return parsed;
            }
            return profile.regNumbers;
          } catch (error) {
            console.error('Error parsing regNumbers:', error, profile.regNumbers);
            return {};
          }
        })(),
        reg_numbers: (() => {
          try {
            if (!profile.regNumbers) return {};
            if (typeof profile.regNumbers === 'string') {
              return JSON.parse(profile.regNumbers);
            }
            return profile.regNumbers;
          } catch (error) {
            console.error('Error parsing reg_numbers:', error, profile.regNumbers);
            return {};
          }
        })(),
        
        // Include other profile fields that might be needed
        hourly_rate: profile.hourly_rate,
        hourlyRate: profile.hourly_rate,
        consulting_mode: profile.consulting_mode,
        consultingMode: profile.consulting_mode,
        pricing_structure: profile.pricing_structure,
        pricingStructure: profile.pricing_structure,
        expertise_areas: profile.expertise_areas,
        skills: profile.skills ? (typeof profile.skills === 'string' ? JSON.parse(profile.skills) : profile.skills) : [],
        services: profile.services ? (typeof profile.services === 'string' ? JSON.parse(profile.services) : profile.services) : [],
        other_service: profile.other_service,
        otherService: profile.other_service,
        experience_years: profile.experience_years,
        work_experience: profile.work_experience,
        education: profile.education ? (typeof profile.education === 'string' && profile.education.trim().startsWith('[') 
          ? JSON.parse(profile.education) : profile.education) : [],
        certifications: profile.certifications ? (typeof profile.certifications === 'string' ? JSON.parse(profile.certifications) : profile.certifications) : [],
        
        // Step 8 - Preferences & Pricing data
        work_preferences: (() => {
          try {
            console.log('Raw work_preferences from DB:', profile.work_preferences);
            console.log('Type of work_preferences:', typeof profile.work_preferences);
            if (!profile.work_preferences) return [];
            if (typeof profile.work_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.work_preferences.replace(/\\u0022/g, '"');
              const parsed = JSON.parse(cleanedString);
              console.log('Parsed work_preferences:', parsed);
              return parsed;
            }
            return profile.work_preferences;
          } catch (error) {
            console.error('Error parsing work_preferences:', error, profile.work_preferences);
            return [];
          }
        })(),
        workPreferences: (() => {
          try {
            if (!profile.work_preferences) return [];
            if (typeof profile.work_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.work_preferences.replace(/\\u0022/g, '"');
              return JSON.parse(cleanedString);
            }
            return profile.work_preferences;
          } catch (error) {
            console.error('Error parsing workPreferences:', error);
            return [];
          }
        })(),
        travel_preferences: (() => {
          try {
            console.log('Raw travel_preferences from DB:', profile.travel_preferences);
            console.log('Type of travel_preferences:', typeof profile.travel_preferences);
            if (!profile.travel_preferences) return [];
            if (typeof profile.travel_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.travel_preferences.replace(/\\u0022/g, '"');
              const parsed = JSON.parse(cleanedString);
              console.log('Parsed travel_preferences:', parsed);
              return parsed;
            }
            return profile.travel_preferences;
          } catch (error) {
            console.error('Error parsing travel_preferences:', error, profile.travel_preferences);
            return [];
          }
        })(),
        travelPreferences: (() => {
          try {
            if (!profile.travel_preferences) return [];
            if (typeof profile.travel_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.travel_preferences.replace(/\\u0022/g, '"');
              return JSON.parse(cleanedString);
            }
            return profile.travel_preferences;
          } catch (error) {
            console.error('Error parsing travelPreferences:', error);
            return [];
          }
        })(),
        availability: (() => {
          try {
            console.log('Raw availability from DB:', profile.availability);
            console.log('Type of availability:', typeof profile.availability);
            if (!profile.availability) return [];
            if (typeof profile.availability === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.availability.replace(/\\u0022/g, '"');
              const parsed = JSON.parse(cleanedString);
              console.log('Parsed availability:', parsed);
              return parsed;
            }
            return profile.availability;
          } catch (error) {
            console.error('Error parsing availability:', error, profile.availability);
            return [];
          }
        })(),
        availability_status: profile.availability_status,
        payment_preferences: (() => {
          try {
            console.log('Raw payment_preferences from DB:', profile.payment_preferences);
            console.log('Type of payment_preferences:', typeof profile.payment_preferences);
            if (!profile.payment_preferences) return [];
            if (typeof profile.payment_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.payment_preferences.replace(/\\u0022/g, '"');
              const parsed = JSON.parse(cleanedString);
              console.log('Parsed payment_preferences:', parsed);
              return parsed;
            }
            return profile.payment_preferences;
          } catch (error) {
            console.error('Error parsing payment_preferences:', error, profile.payment_preferences);
            return [];
          }
        })(),
        paymentPreferences: (() => {
          try {
            if (!profile.payment_preferences) return [];
            if (typeof profile.payment_preferences === 'string') {
              // Handle escaped Unicode characters (\u0022 = double quotes)
              let cleanedString = profile.payment_preferences.replace(/\\u0022/g, '"');
              return JSON.parse(cleanedString);
            }
            return profile.payment_preferences;
          } catch (error) {
            console.error('Error parsing paymentPreferences:', error);
            return [];
          }
        })(),
        licenses: (() => {
          try {
            if (!profile.licenses) return [];
            let licensesData = typeof profile.licenses === 'string' ? JSON.parse(profile.licenses) : profile.licenses;
            
            // Transform license data to match frontend interface
            return licensesData.map(license => {
              // If it's already in the correct format (has 'name' field), return as is
              if (license.name) {
                return license;
              }
              
              // Otherwise, transform from database format to frontend format
              const transformed = {
                id: license.id,
                name: license.licenseType || license.name || '',
                body: license.issuingAuthority || license.body || '',
                number: license.licenseNumber || license.number || '',
                jurisdiction: license.jurisdiction || 'Not specified', // Default for missing required field
                restrictions: license.restrictions || '',
                url: license.url || '',
                fileName: license.uploadedFile || license.fileName || '',
                noExpiration: license.noExpiration || false,
                filePreview: license.filePreview || ''
              };
              
              // Parse issue date
              if (license.issueDate) {
                const issueDate = new Date(license.issueDate);
                const months = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];
                transformed.issueMonth = months[issueDate.getMonth()];
                transformed.issueYear = issueDate.getFullYear().toString();
              } else {
                transformed.issueMonth = license.issueMonth || '';
                transformed.issueYear = license.issueYear || '';
              }
              
              // Parse expiration date
              if (license.expirationDate) {
                const expirationDate = new Date(license.expirationDate);
                const months = ['January', 'February', 'March', 'April', 'May', 'June',
                              'July', 'August', 'September', 'October', 'November', 'December'];
                transformed.expiryMonth = months[expirationDate.getMonth()];
                transformed.expiryYear = expirationDate.getFullYear().toString();
              } else {
                transformed.expiryMonth = license.expiryMonth || '';
                transformed.expiryYear = license.expiryYear || '';
              }
              
              return transformed;
            });
          } catch (error) {
            console.error('Error parsing licenses:', error, profile.licenses);
            return [];
          }
        })()
      };
    } else {
      // If no profile exists, include basic user data
      profileData = {
        first_name: user.first_name,
        last_name: user.last_name,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        phone_number: user.phone_number,
        phone: user.phone_number,
        phoneNumber: user.phone_number
      };
    }

    res.json({
      success: true,
      data: {
        onboardingCompleted: user.onboarding_completed,
        onboardingStep: user.onboarding_step,
        profileCompletion,
        userRole: user.role,
        profileData
      }
    });

  } catch (error) {
    console.error('Get onboarding status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get onboarding status',
      error: error.message
    });
  }
};

// Generic save consultant step handler
exports.saveConsultantStep = async (req, res) => {
  try {
    const userId = req.user.id;
    const { step, data } = req.body;

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'consultant') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized or invalid user role'
      });
    }

    // Try to get a profile with actual data first (non-null bio)
    let profile = await ConsultantProfile.findOne({ 
      where: { 
        user_id: userId,
        bio: { [Op.ne]: null }
      },
      order: [['id', 'ASC']]
    });
    
    // If no profile with bio found, get any profile for this user
    if (!profile) {
      profile = await ConsultantProfile.findOne({ 
        where: { user_id: userId }, 
        order: [['id', 'ASC']]
      });
    }
    if (!profile) {
      profile = await ConsultantProfile.create({ user_id: userId });
    }

    const updateData = {};
    const userUpdateData = {};
    
    switch (step) {
      case 1: // Personal Details
        if (data.firstName) {
          userUpdateData.first_name = data.firstName;
          updateData.first_name = data.firstName;
        }
        if (data.lastName) {
          userUpdateData.last_name = data.lastName;
          updateData.last_name = data.lastName;
        }
        if (data.middleName) updateData.middle_name = data.middleName;
        if (data.email) {
          userUpdateData.email = data.email;
          updateData.email = data.email;
        }
        if (data.phone || data.phoneNumber) {
          const phoneValue = data.phone || data.phoneNumber;
          userUpdateData.phone = phoneValue;
          updateData.phone = phoneValue;
        }
        if (data.street) updateData.street_address = data.street;
        if (data.city) updateData.city = data.city;
        if (data.province) updateData.province = data.province;
        if (data.zip) updateData.postal_code = data.zip;
        if (data.timeZone) updateData.time_zone = data.timeZone;
        if (data.location) updateData.location = data.location;
        if (data.languages) updateData.languages = JSON.stringify(data.languages);
        if (data.website) updateData.website = data.website;
        if (data.avatar || data.avatarUrl) updateData.avatar = data.avatar || data.avatarUrl;
        if (data.dateOfBirth) updateData.date_of_birth = data.dateOfBirth;
        if (data.address) updateData.address = JSON.stringify(data.address);
        break;

      case 2: // Education
        if (data.education) {
          if (typeof data.education === 'string') {
            // If string, save as is
            updateData.education = data.education;
          } else {
            // If object/array, stringify before saving
            updateData.education = JSON.stringify(data.education);
          }
        }
        break;

      case 3: // Work Experience
        if (data.workExperience) updateData.work_experience = JSON.stringify(data.workExperience);
        if (data.yearsExperience) updateData.years_experience = data.yearsExperience;
        break;

      case 4: // Professional Bio
        if (data.bio) updateData.bio = data.bio;
        if (data.profileSummary) updateData.profile_summary = data.profileSummary;
        if (data.professionalTitle) updateData.professional_title = data.professionalTitle;
        if (data.specialization) updateData.specialization = data.specialization;
        if (data.designations) updateData.designations = JSON.stringify(data.designations);
        if (data.regNumbers) updateData.regNumbers = JSON.stringify(data.regNumbers);
        break;

      case 5: // Skills & Services
        console.log('=== STEP 5 DEBUG ===');
        console.log('Received data for step 5:', JSON.stringify(data, null, 2));
        console.log('data.skills:', data.skills);
        console.log('data.services:', data.services);
        console.log('data.otherService:', data.otherService);
        
        if (data.skills) {
          console.log('Saving skills:', data.skills);
          updateData.skills = JSON.stringify(data.skills);
          // Also update expertise_areas with the skills for backward compatibility
          updateData.expertise_areas = data.skills.join(', ');
        }
        if (data.services) {
          console.log('Saving services:', data.services);
          updateData.services = JSON.stringify(data.services);
        }
        if (data.otherService) {
          console.log('Saving otherService:', data.otherService);
          updateData.other_service = data.otherService;
        }
        
        console.log('updateData for step 5:', updateData);
        console.log('=== END STEP 5 DEBUG ===');
        break;

      case 6: // Certifications
        console.log('=== STEP 6 CERTIFICATIONS DEBUG ===');
        console.log('Received data for step 6:', JSON.stringify(data, null, 2));
        console.log('data.certifications:', data.certifications);
        
        if (data.certifications) {
          // Ensure each certification has all required fields including url and fileUrl
          const processedCertifications = data.certifications.map(cert => {
            const processedCert = {
              id: cert.id || Date.now() + Math.random(),
              name: cert.name || '',
              body: cert.body || '',
              issueMonth: cert.issueMonth || '',
              issueYear: cert.issueYear || '',
              expirationMonth: cert.expirationMonth || '',
              expirationYear: cert.expirationYear || '',
              credentialId: cert.credentialId || '',
              url: cert.url || '', // Ensure URL field is preserved
              description: cert.description || '',
              fileUrl: cert.fileUrl || '', // Ensure fileUrl field is preserved
              fileName: cert.fileName || ''
            };
            console.log('Processing certification:', processedCert);
            return processedCert;
          });
          
          console.log('Saving processed certifications:', processedCertifications);
          updateData.certifications = JSON.stringify(processedCertifications);
        }
        
        console.log('updateData for step 6:', updateData);
        console.log('=== END STEP 6 DEBUG ===');
        break;

      case 7: // Licenses
        console.log('=== STEP 7 LICENSES DEBUG ===');
        console.log('Received data for step 7:', JSON.stringify(data, null, 2));
        console.log('data.licenses:', data.licenses);
        
        if (data.licenses) {
          console.log('Saving licenses:', data.licenses);
          updateData.licenses = JSON.stringify(data.licenses);
        }
        
        console.log('updateData for step 7:', updateData);
        console.log('=== END STEP 7 DEBUG ===');
        break;

      case 8: // Preferences & Pricing
        if (data.hourlyRate) updateData.hourly_rate = data.hourlyRate;
        if (data.consultingMode) updateData.consulting_mode = data.consultingMode;
        if (data.pricingStructure) updateData.pricing_structure = data.pricingStructure;
        if (data.availability) updateData.availability = JSON.stringify(data.availability);
        if (data.workPreferences) updateData.work_preferences = JSON.stringify(data.workPreferences);
        if (data.travelPreferences) updateData.travel_preferences = JSON.stringify(data.travelPreferences);
        if (data.paymentPreferences) updateData.payment_preferences = JSON.stringify(data.paymentPreferences);
        break;

      case 9: // Review
        if (data.reviewData) {
          updateData.review_data = JSON.stringify(data.reviewData);
          updateData.profile_reviewed = true;
        }
        break;

      case 10: // Verification
        if (data.verificationStatus) updateData.verification_status = data.verificationStatus;
        if (data.verificationData) updateData.verification_data = JSON.stringify(data.verificationData);
        break;

      case 11: // Complete Registration
        console.log('=== STEP 11 DEBUG ===');
        console.log('Received data:', data);
        console.log('termsAgreed:', data.termsAgreed);
        console.log('privacyAgreed:', data.privacyAgreed);
        if (data.termsAgreed) updateData.terms_agreed = data.termsAgreed;
        if (data.privacyAgreed) updateData.privacy_agreed = data.privacyAgreed;
        console.log('UpdateData after step 11:', updateData);
        console.log('=== END STEP 11 DEBUG ===');
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid step number'
        });
    }

    // Update user data if needed
    if (Object.keys(userUpdateData).length > 0) {
      await user.update(userUpdateData);
    }

    // Update profile data
    if (Object.keys(updateData).length > 0) {
      console.log('=== BEFORE UPDATE ===');
      console.log('Current profile skills:', profile.skills);
      console.log('Current profile services:', profile.services);
      console.log('Updating with:', updateData);
      
      await profile.update(updateData);
      
      // Reload to verify the update
      await profile.reload();
      
      console.log('=== AFTER UPDATE ===');
      console.log('Updated profile skills:', profile.skills);
      console.log('Updated profile services:', profile.services);
      console.log('=== END UPDATE DEBUG ===');
    }

    // Update onboarding step (don't go backwards)
    let newStep = step;
    let onboardingCompleted = user.onboarding_completed;
    
    if (step >= user.onboarding_step) {
      newStep = Math.min(step + 1, 11);
      
      // Only mark as complete if:
      // 1. Reached final step AND
      // 2. Profile completion is 100%
      if (step === 11) {
        console.log('=== STEP 11 COMPLETION CHECK ===');
        console.log('Profile before completion check:', {
          terms_agreed: profile.terms_agreed,
          privacy_agreed: profile.privacy_agreed,
          bio: profile.bio,
          location: profile.location,
          professional_title: profile.professional_title,
          skills: profile.skills,
          languages: profile.languages,
          experience_years: profile.experience_years,
          education: profile.education,
          certifications: profile.certifications,
          hourly_rate: profile.hourly_rate,
          availability: profile.availability,
          work_preferences: profile.work_preferences
        });
        const profileCompletion = calculateProfileCompletion(user, profile);
        console.log('Profile completion percentage:', profileCompletion);
        if (profileCompletion >= 100) {
          onboardingCompleted = true;
          console.log('Onboarding marked as complete');
        } else {
          console.log('Profile not complete enough, keeping step at 11');
        }
        console.log('=== END STEP 11 COMPLETION CHECK ===');
        // Keep step at 11 but don't mark complete if profile is incomplete
      }
      
      await user.update({ 
        onboarding_step: newStep,
        onboarding_completed: onboardingCompleted
      });
    }

    const profileCompletion = calculateProfileCompletion(user, profile);

    res.json({
      success: true,
      message: 'Step saved successfully',
      data: {
        currentStep: step,
        nextStep: step < 11 ? step + 1 : 11,
        profileCompletion,
        onboardingCompleted: onboardingCompleted
      }
    });

  } catch (error) {
    console.error('Save consultant step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save step',
      error: error.message
    });
  }
};

// Individual consultant step handlers
exports.saveConsultantStep1 = async (req, res) => {
  req.body = { step: 1, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep2 = async (req, res) => {
  req.body = { step: 2, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep3 = async (req, res) => {
  req.body = { step: 3, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep4 = async (req, res) => {
  req.body = { step: 4, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep5 = async (req, res) => {
  req.body = { step: 5, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep6 = async (req, res) => {
  req.body = { step: 6, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep7 = async (req, res) => {
  req.body = { step: 7, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep8 = async (req, res) => {
  req.body = { step: 8, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep9 = async (req, res) => {
  req.body = { step: 9, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep10 = async (req, res) => {
  req.body = { step: 10, data: req.body };
  return exports.saveConsultantStep(req, res);
};

exports.saveConsultantStep11 = async (req, res) => {
  req.body = { step: 11, data: req.body };
  return exports.saveConsultantStep(req, res);
};

// Complete consultant onboarding
exports.completeConsultantOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'consultant') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized or invalid user role'
      });
    }

    await user.update({
      onboarding_completed: true,
      onboarding_step: 11
    });

    res.json({
      success: true,
      message: 'Consultant onboarding completed successfully',
      data: {
        onboardingCompleted: true,
        onboardingStep: 11
      }
    });

  } catch (error) {
    console.error('Complete consultant onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete onboarding',
      error: error.message
    });
  }
};

// Generic save organization step handler
exports.saveOrganizationStep = async (req, res) => {
  try {
    const userId = req.user.id;
    const { step, data } = req.body;

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'organization') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized or invalid user role'
      });
    }

    const updateData = {};
    const userUpdateData = {};
    
    switch (step) {
      case 1: // Basic Info
        if (data.firstName) userUpdateData.first_name = data.firstName;
        if (data.lastName) userUpdateData.last_name = data.lastName;
        if (data.phoneNumber) userUpdateData.phone_number = data.phoneNumber;
        
        // Organization profile fields
        if (data.orgName) updateData.company_name = data.orgName;
        if (data.companyName) updateData.company_name = data.companyName; // Support both field names
        if (data.industry) updateData.industry = data.industry;
        if (data.companySize) updateData.company_size = data.companySize;
        if (data.website) updateData.website_url = data.website;
        if (data.serviceAreas) updateData.consulting_type = JSON.stringify(data.serviceAreas);
        
        // Location fields - store as JSON in office_locations
        const locationData = {};
        if (data.country) locationData.country = data.country;
        if (data.state) locationData.state = data.state;
        if (data.city) locationData.city = data.city;
        if (data.street) locationData.street = data.street;
        if (data.zip) locationData.zip = data.zip;
        if (data.timezone) locationData.timezone = data.timezone;
        
        if (Object.keys(locationData).length > 0) {
          updateData.office_locations = JSON.stringify(locationData);
        }
        
        // Logo URL
        if (data.logoUrl) updateData.logo_url = data.logoUrl;
        break;

      case 2: // Contacts
        console.log('=== BACKEND STEP 2 SAVE ===');
        console.log('Received data:', data);
        
        // Handle contacts array
        if (data.contacts && Array.isArray(data.contacts)) {
          updateData.contacts = JSON.stringify(data.contacts);
          console.log('Saving contacts array with', data.contacts.length, 'contacts');
          
          // Also save first contact as legacy fields for backward compatibility
          if (data.contacts.length > 0) {
            const firstContact = data.contacts[0];
            updateData.contact_person = `${firstContact.firstName} ${firstContact.lastName}`.trim();
            updateData.contact_email = firstContact.email;
            updateData.phone = firstContact.phone;
          }
        }
        
        // Legacy support for individual contact fields
        if (data.contactEmail) updateData.contact_email = data.contactEmail;
        if (data.contactPhone) updateData.phone = data.contactPhone;
        if (data.primaryContact) updateData.contact_person = JSON.stringify(data.primaryContact);
        break;

      case '3a': // Job Basics
        console.log('=== BACKEND STEP 3A SAVE ===');
        console.log('Received data:', data);
        
        if (data.consultingTypes) {
          updateData.consulting_types_3a = JSON.stringify(data.consultingTypes);
          console.log('Saving consultingTypes:', data.consultingTypes.length, 'types');
        }
        if (data.workModes) {
          updateData.work_mode_preferences = JSON.stringify(data.workModes);
          console.log('Saving workModes:', data.workModes.length, 'modes');
        }
        if (data.duration) {
          updateData.engagement_duration = data.duration;
          console.log('Saving duration:', data.duration);
        }
        if (data.budgetType) {
          updateData.budget_type = data.budgetType;
          console.log('Saving budgetType:', data.budgetType);
        }
        if (data.budgetValue || data.budgetAmount) {
          updateData.budget_amount = data.budgetValue || data.budgetAmount;
          console.log('Saving budget amount:', data.budgetValue || data.budgetAmount);
        }
        if (data.currency) {
          updateData.budget_currency = data.currency;
          console.log('Saving currency:', data.currency);
        }
        if (data.expertiseLevel) {
          updateData.required_expertise_level = data.expertiseLevel;
          console.log('Saving expertiseLevel:', data.expertiseLevel);
        }
        
        console.log('UpdateData for step 3a:', updateData);
        console.log('=== END BACKEND STEP 3A SAVE ===');
        break;

      case '3b': // Defaults
        console.log('=== BACKEND STEP 3B SAVE ===');
        console.log('Received data:', data);
        
        if (data.defaultBudget) {
          updateData.default_budget = data.defaultBudget;
          console.log('Saving defaultBudget:', data.defaultBudget);
        }
        if (data.defaultCurrency) {
          updateData.budget_currency = data.defaultCurrency;
          console.log('Saving defaultCurrency:', data.defaultCurrency);
        }
        if (data.defaultPaymentTerms) {
          updateData.payment_terms = data.defaultPaymentTerms;
          console.log('Saving defaultPaymentTerms:', data.defaultPaymentTerms);
        }
        if (data.communicationPreferences) {
          updateData.communication_preferences = JSON.stringify(data.communicationPreferences);
          console.log('Saving communicationPreferences:', data.communicationPreferences.length, 'preferences');
        }
        if (data.reportingFrequency) {
          updateData.reporting_frequency = data.reportingFrequency;
          console.log('Saving reportingFrequency:', data.reportingFrequency);
        }
        if (data.customReportingSchedule) {
          updateData.custom_reporting_schedule = data.customReportingSchedule;
          console.log('Saving customReportingSchedule:', data.customReportingSchedule);
        }
        if (data.ndaRequired !== undefined) {
          updateData.nda_required = data.ndaRequired;
          console.log('Saving ndaRequired:', data.ndaRequired);
        }
        if (data.ndaTemplate) {
          updateData.nda_template = data.ndaTemplate;
          console.log('Saving ndaTemplate:', data.ndaTemplate.substring(0, 100) + '...');
        }
        if (data.contractTemplate) {
          updateData.contract_template = data.contractTemplate;
          console.log('Saving contractTemplate:', data.contractTemplate.substring(0, 100) + '...');
        }
        if (data.notifications) {
          updateData.notification_preferences = JSON.stringify(data.notifications);
          console.log('Saving notifications:', data.notifications);
        }
        
        // Additional Step 3b fields (these may not have dedicated DB columns, so store in preferences)
        const additionalPreferences = {};
        if (data.autoApprove !== undefined) {
          additionalPreferences.autoApprove = data.autoApprove;
          console.log('Saving autoApprove in preferences:', data.autoApprove);
        }
        if (data.approvalThreshold) {
          additionalPreferences.approvalThreshold = data.approvalThreshold;
          console.log('Saving approvalThreshold in preferences:', data.approvalThreshold);
        }
        
        // Store additional preferences if any exist
        if (Object.keys(additionalPreferences).length > 0) {
          // Merge with existing preferences
          let existingPrefs = {};
          if (data.preferences) {
            try {
              existingPrefs = typeof data.preferences === 'string' ? JSON.parse(data.preferences) : data.preferences;
            } catch (e) {
              console.log('Could not parse existing preferences, starting fresh');
            }
          }
          const mergedPrefs = { ...existingPrefs, ...additionalPreferences };
          updateData.preferences = JSON.stringify(mergedPrefs);
          console.log('Merged preferences:', mergedPrefs);
        }
        
        // Legacy fields support
        if (data.defaultDuration) updateData.default_duration = data.defaultDuration;
        if (data.preferences && Object.keys(additionalPreferences).length === 0) {
          updateData.preferences = JSON.stringify(data.preferences);
        }
        
        console.log('UpdateData for step 3b:', updateData);
        console.log('=== END BACKEND STEP 3B SAVE ===');
        break;

      case '4a': // Job Description
        console.log('=== BACKEND STEP 4A SAVE ===');
        console.log('Received data:', data);
        
        if (data.jobTitle) {
          updateData.job_title = data.jobTitle;
          console.log('Setting job_title:', data.jobTitle);
        }
        if (data.description) {
          updateData.job_description = data.description;
          console.log('Setting job_description:', data.description.substring(0, 100) + '...');
        }
        if (data.attachments) {
          updateData.attachments = JSON.stringify(data.attachments);
          console.log('Setting attachments:', data.attachments.length, 'files');
        }
        
        console.log('UpdateData for step 4a:', updateData);
        console.log('=== END BACKEND STEP 4A SAVE ===');
        break;

      case '4b': // Skills & Expertise
        if (data.requiredSkills) updateData.required_skills = JSON.stringify(data.requiredSkills);
        if (data.preferredSkills) updateData.preferred_skills = JSON.stringify(data.preferredSkills);
        if (data.expertiseLevel) updateData.required_expertise_level = data.expertiseLevel;
        break;

      case '4c': // Scope & Duration
        if (data.projectScope) updateData.project_scope = data.projectScope;
        if (data.projectDuration) updateData.project_duration = data.projectDuration;
        if (data.startDate) updateData.start_date = data.startDate;
        if (data.endDate) updateData.end_date = data.endDate;
        if (data.timeCommitment) updateData.time_commitment = data.timeCommitment;
        if (data.teamSize) updateData.team_size = data.teamSize;
        break;

      case '4d': // Budget & Terms
        console.log('=== BACKEND STEP 4D SAVE ===');
        console.log('Received data:', data);
        
        if (data.budgetMin) updateData.budget_min = data.budgetMin;
        if (data.budgetMax) updateData.budget_max = data.budgetMax;
        if (data.paymentTerms) updateData.payment_terms = data.paymentTerms;
        if (data.contractType) updateData.contract_type = data.contractType;
        
        // Always store budget details, even if some fields are empty
        const budgetDetails = {
          budgetStructure: data.budgetStructure || '',
          budgetAmount: data.budgetAmount || '',
          currency: data.currency || 'CAD',
          ndaRequired: data.ndaRequired !== undefined ? data.ndaRequired : false,
          additionalTerms: data.additionalTerms || ''
        };
        updateData.budget_details = JSON.stringify(budgetDetails);
        
        console.log('Budget details to save:', budgetDetails);
        console.log('UpdateData for step 4d:', updateData);
        break;

      case 5: // Review
        if (data.reviewData) {
          updateData.review_data = JSON.stringify(data.reviewData);
          updateData.profile_reviewed = true;
        }
        break;

      case 6: // Verification
        if (data.verificationStatus) updateData.verification_status = data.verificationStatus;
        if (data.verificationData) updateData.verification_data = JSON.stringify(data.verificationData);
        break;

      case 7: // Complete Registration
        if (data.termsAgreed) updateData.terms_agreed = data.termsAgreed;
        if (data.privacyAgreed) updateData.privacy_agreed = data.privacyAgreed;
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid step'
        });
    }

    // Update user data if needed
    if (Object.keys(userUpdateData).length > 0) {
      await user.update(userUpdateData);
    }

    // Check if profile exists and create/update accordingly
    let profile = await OrganizationProfile.findOne({ where: { user_id: userId } });
    if (!profile) {
      // Create new profile with updateData included
      const createData = { user_id: userId, ...updateData };
      profile = await OrganizationProfile.create(createData);
    } else {
      // Update existing profile
      if (Object.keys(updateData).length > 0) {
        await profile.update(updateData);
      }
    }

    // Update onboarding step
    const maxStep = 7;
    const currentStepNum = typeof step === 'string' ? 
      (step.includes('a') || step.includes('b') || step.includes('c') || step.includes('d') ? 
        parseInt(step.charAt(0)) : parseInt(step)) : step;
    
    let newStep = currentStepNum;
    let onboardingCompleted = user.onboarding_completed;
    
    if (currentStepNum >= user.onboarding_step) {
      newStep = Math.min(currentStepNum + 1, maxStep);
      
      // Only mark as complete if profile is actually complete
      if (currentStepNum === 7) {
        const profileCompletion = calculateProfileCompletion(user, profile);
        if (profileCompletion >= 100) {
          onboardingCompleted = true;
        }
      }
      
      await user.update({ 
        onboarding_step: newStep,
        onboarding_completed: onboardingCompleted
      });
    }

    const profileCompletion = calculateProfileCompletion(user, profile);

    res.json({
      success: true,
      message: 'Step saved successfully',
      data: {
        currentStep: step,
        nextStep: currentStepNum < maxStep ? currentStepNum + 1 : maxStep,
        profileCompletion,
        onboardingCompleted: onboardingCompleted
      }
    });

  } catch (error) {
    console.error('Save organization step error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save step',
      error: error.message
    });
  }
};

// Individual organization step handlers
exports.saveOrganizationStep1 = async (req, res) => {
  req.body = { step: 1, data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep2 = async (req, res) => {
  req.body = { step: 2, data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep3a = async (req, res) => {
  req.body = { step: '3a', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep3b = async (req, res) => {
  req.body = { step: '3b', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep4a = async (req, res) => {
  req.body = { step: '4a', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep4b = async (req, res) => {
  req.body = { step: '4b', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep4c = async (req, res) => {
  req.body = { step: '4c', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep4d = async (req, res) => {
  req.body = { step: '4d', data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep5 = async (req, res) => {
  req.body = { step: 5, data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep6 = async (req, res) => {
  req.body = { step: 6, data: req.body };
  return exports.saveOrganizationStep(req, res);
};

exports.saveOrganizationStep7 = async (req, res) => {
  req.body = { step: 7, data: req.body };
  return exports.saveOrganizationStep(req, res);
};

// Complete organization onboarding
exports.completeOrganizationOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'organization') {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized or invalid user role'
      });
    }

    await user.update({
      onboarding_completed: true,
      onboarding_step: 7
    });

    res.json({
      success: true,
      message: 'Organization onboarding completed successfully',
      data: {
        onboardingCompleted: true,
        onboardingStep: 7
      }
    });

  } catch (error) {
    console.error('Complete organization onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete onboarding',
      error: error.message
    });
  }
};

// Complete onboarding (generic)
exports.completeOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('=== COMPLETE ONBOARDING DEBUG ===');
    console.log('User ID:', userId);
    
    const user = await User.findByPk(userId, {
      include: [
        { model: ConsultantProfile, as: 'consultantProfile' },
        { model: OrganizationProfile, as: 'organizationProfile' }
      ]
    });

    if (!user) {
      console.log('User not found');
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('User role:', user.role);
    const profile = user.role === 'consultant' ? user.consultantProfile : user.organizationProfile;
    console.log('Profile found:', !!profile);
    
    if (profile) {
      console.log('Profile data:', {
        terms_agreed: profile.terms_agreed,
        privacy_agreed: profile.privacy_agreed,
        bio: profile.bio,
        location: profile.location,
        professional_title: profile.professional_title,
        skills: profile.skills,
        languages: profile.languages,
        experience_years: profile.experience_years,
        education: profile.education,
        certifications: profile.certifications,
        hourly_rate: profile.hourly_rate,
        availability: profile.availability,
        work_preferences: profile.work_preferences
      });
    }
    
    const profileCompletion = calculateProfileCompletion(user, profile);
    console.log('Profile completion in complete endpoint:', profileCompletion);
    
    // Only allow completion if profile is actually complete
    if (profileCompletion < 100) {
      const missingFields = getMissingFields(user, profile);
      console.log('Missing fields:', missingFields);
      console.log('=== END COMPLETE ONBOARDING DEBUG ===');
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields before finishing onboarding',
        data: {
          profileCompletion,
          missingFields: missingFields
        }
      });
    }

    const maxStep = user.role === 'consultant' ? 11 : 7;

    await user.update({
      onboarding_completed: true,
      onboarding_step: maxStep
    });

    console.log('Onboarding completed successfully');
    console.log('=== END COMPLETE ONBOARDING DEBUG ===');

    res.json({
      success: true,
      message: 'Onboarding completed successfully',
      data: {
        onboardingCompleted: true,
        onboardingStep: maxStep,
        userRole: user.role,
        profileCompletion
      }
    });

  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete onboarding',
      error: error.message
    });
  }
};

// Skip onboarding
exports.skipOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update({
      onboarding_completed: true,
      onboarding_step: user.role === 'consultant' ? 11 : 7
    });

    res.json({
      success: true,
      message: 'Onboarding skipped successfully',
      data: {
        onboardingCompleted: true,
        onboardingStep: user.role === 'consultant' ? 11 : 7
      }
    });

  } catch (error) {
    console.error('Skip onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to skip onboarding',
      error: error.message
    });
  }
};

// Get user debug info (for testing)
exports.getUserDebugInfo = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get profile
    let profile = null;
    if (user.role === 'consultant') {
      profile = await ConsultantProfile.findOne({ where: { user_id: userId } });
    } else {
      profile = await OrganizationProfile.findOne({ where: { user_id: userId } });
    }

    const profileCompletion = calculateProfileCompletion(user, profile);

    res.json({
      success: true,
      data: {
        userId: user.id,
        email: user.email,
        role: user.role,
        first_name: user.first_name,
        last_name: user.last_name,
        phone_number: user.phone_number,
        onboarding_completed: user.onboarding_completed,
        onboarding_step: user.onboarding_step,
        profileCompletion,
        hasProfile: !!profile,
        profileData: profile ? {
          id: profile.id,
          bio: profile.bio,
          hourly_rate: profile.hourly_rate,
          expertise_areas: profile.expertise_areas,
          years_experience: profile.years_experience
        } : null
      }
    });

  } catch (error) {
    console.error('Get user debug info error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user debug info',
      error: error.message
    });
  }
};

// Reset onboarding (for testing)
exports.resetOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await user.update({
      onboarding_completed: false,
      onboarding_step: 1
    });

    res.json({
      success: true,
      message: 'Onboarding reset successfully',
      data: {
        onboardingCompleted: false,
        onboardingStep: 1
      }
    });

  } catch (error) {
    console.error('Reset onboarding error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset onboarding',
      error: error.message
    });
  }
};
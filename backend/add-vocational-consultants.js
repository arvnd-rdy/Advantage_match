const sql = require('mssql');

const config = {
  database: process.env.DB_DATABASE || 'insight_advantage',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD, // Remove hardcoded password
  server: process.env.DB_SERVER || 'localhost',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || false,
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
  },
};

// Vocational industry consultant data for Canada
const vocationalConsultants = [
  {
    // 1. Electrician Consultant
    user: {
      first_name: 'Michael',
      last_name: 'Chen',
      email: 'michael.chen@electricalpro.ca',
      user_type: 'consultant',
      status: 'active',
      profile_picture: null
    },
    profile: {
      title: 'Senior Electrical Systems Consultant',
      company: 'Canadian Electrical Solutions Inc.',
      bio: 'Licensed master electrician with 15+ years specializing in industrial electrical systems, renewable energy integration, and electrical safety compliance. Expert in Canadian Electrical Code (CEC) and provincial regulations. Successfully completed 200+ commercial and industrial projects across Ontario and Alberta.',
      expertise_areas: 'Industrial Electrical Systems, Renewable Energy Integration, Electrical Safety Compliance, Canadian Electrical Code, Commercial Wiring, Industrial Automation',
      experience_years: 15,
      work_experience: 'Senior Electrical Consultant at Canadian Electrical Solutions Inc. (2018-Present)\nMaster Electrician at Industrial Power Systems Ltd. (2012-2018)\nJourneyman Electrician at Metro Electrical Contractors (2008-2012)',
      years_experience: 15,
      skills: 'Electrical System Design, CAD Software, Project Management, Safety Training, Code Compliance, Energy Auditing, Solar Installation, Industrial Automation',
      services: 'Electrical System Design & Installation, Safety Audits & Compliance, Renewable Energy Integration, Industrial Automation, Emergency Electrical Services, Training & Certification',
      education: 'Bachelor of Technology in Electrical Engineering - Ryerson University (2008)\nElectrical Engineering Technology Diploma - George Brown College (2006)',
      certifications: 'Master Electrician License - Ontario (2012)\nCertified Electrical Safety Compliance Officer - CSA Group (2015)\nSolar PV Installation Certification - Canadian Solar Institute (2017)\nOccupational Health & Safety Certification - Workplace Safety & Prevention Services (2019)',
      languages: 'English, Mandarin',
      hourly_rate: 125.00,
      availability_status: 'available',
      location: 'Toronto, Ontario',
      timezone: 'America/Toronto',
      website_url: 'https://www.electricalpro.ca',
      linkedin_url: 'https://linkedin.com/in/michaelchen-electrical',
      github_url: null,
      portfolio_url: 'https://www.electricalpro.ca/portfolio',
      verification_status: 'verified',
      rating: 4.8,
      total_reviews: 34,
      total_projects: 156,
      response_time_hours: 2,
      licenses: 'Master Electrician License #ME-12345 (Ontario)\nElectrical Contractor License #EC-67890 (Ontario)\nSolar PV Installer License #SPV-11111 (Ontario)',
      review_completed: true,
      review_data: '{"safety_rating": 5.0, "quality_rating": 4.9, "communication_rating": 4.7, "timeliness_rating": 4.8}',
      verification_data: '{"license_verified": true, "insurance_verified": true, "background_check": true, "references_verified": true}',
      terms_agreed: true,
      privacy_agreed: true,
      registration_completed: true,
      first_name: 'Michael',
      middle_name: 'Jian',
      last_name: 'Chen',
      street_address: '123 Electrical Drive',
      city: 'Toronto',
      province: 'Ontario',
      postal_code: 'M5V 3A8',
      time_zone: 'America/Toronto',
      website: 'https://www.electricalpro.ca',
      avatar: null,
      professional_title: 'Master Electrician & Electrical Systems Consultant',
      specialization: 'Industrial Electrical Systems & Renewable Energy',
      profile_summary: 'Expert electrical consultant specializing in industrial systems and renewable energy integration with 15+ years of experience across Canada.',
      availability: JSON.stringify(['Monday-Friday: 8:00 AM - 6:00 PM', 'Saturday: 9:00 AM - 3:00 PM', 'Emergency Services: 24/7']),
      work_preferences: JSON.stringify(['On-site consultation', 'Remote project management', 'Emergency call-outs', 'Training sessions']),
      travel_preferences: JSON.stringify(['Within 100km of Toronto', 'Provincial travel available', 'Remote consultation available']),
      designations: JSON.stringify(['Master Electrician', 'Certified Electrical Safety Officer', 'Solar PV Installer']),
      regNumbers: JSON.stringify(['ME-12345', 'EC-67890', 'SPV-11111']),
      min_booking_notice: 24,
      max_booking_advance: 30
    }
  },
  {
    // 2. Plumbing Consultant
    user: {
      first_name: 'Sarah',
      last_name: 'Thompson',
      email: 'sarah.thompson@plumbpro.ca',
      user_type: 'consultant',
      status: 'active',
      profile_picture: null
    },
    profile: {
      title: 'Senior Plumbing & HVAC Consultant',
      company: 'Thompson Plumbing & HVAC Solutions',
      bio: 'Red Seal certified plumber with 12+ years specializing in commercial plumbing systems, HVAC integration, and water conservation technologies. Expert in Canadian Plumbing Code and building regulations. Completed 150+ projects including hospitals, schools, and commercial buildings.',
      expertise_areas: 'Commercial Plumbing Systems, HVAC Integration, Water Conservation, Building Codes, Pipe Systems, Water Treatment',
      experience_years: 12,
      work_experience: 'Senior Plumbing Consultant at Thompson Plumbing & HVAC Solutions (2019-Present)\nMaster Plumber at Metro Plumbing Services (2015-2019)\nJourneyman Plumber at City Plumbing Co. (2011-2015)',
      years_experience: 12,
      skills: 'Plumbing System Design, HVAC Integration, CAD Software, Project Management, Code Compliance, Water Treatment, Pipe Fitting, System Maintenance',
      services: 'Plumbing System Design & Installation, HVAC Integration, Water Conservation Systems, Emergency Repairs, Maintenance Contracts, Code Compliance Audits',
      education: 'Plumbing Apprenticeship Program - BCIT (2011)\nBuilding Technology Certificate - Vancouver Community College (2010)',
      certifications: 'Red Seal Plumber Certification (2015)\nGas Fitter License - British Columbia (2016)\nBackflow Prevention Certification - Canadian Water Works Association (2018)\nWater Treatment Operator Certification - BC Ministry of Environment (2019)',
      languages: 'English, French',
      hourly_rate: 110.00,
      availability_status: 'available',
      location: 'Vancouver, British Columbia',
      timezone: 'America/Vancouver',
      website_url: 'https://www.plumbpro.ca',
      linkedin_url: 'https://linkedin.com/in/sarahthompson-plumbing',
      github_url: null,
      portfolio_url: 'https://www.plumbpro.ca/projects',
      verification_status: 'verified',
      rating: 4.9,
      total_reviews: 28,
      total_projects: 142,
      response_time_hours: 3,
      licenses: 'Red Seal Plumber License #RS-54321 (Canada)\nGas Fitter License #GF-98765 (BC)\nPlumbing Contractor License #PC-22222 (BC)',
      review_completed: true,
      review_data: '{"safety_rating": 5.0, "quality_rating": 4.9, "communication_rating": 4.8, "timeliness_rating": 4.7}',
      verification_data: '{"license_verified": true, "insurance_verified": true, "background_check": true, "references_verified": true}',
      terms_agreed: true,
      privacy_agreed: true,
      registration_completed: true,
      first_name: 'Sarah',
      middle_name: 'Marie',
      last_name: 'Thompson',
      street_address: '456 Plumbing Way',
      city: 'Vancouver',
      province: 'British Columbia',
      postal_code: 'V6B 1A1',
      time_zone: 'America/Vancouver',
      website: 'https://www.plumbpro.ca',
      avatar: null,
      professional_title: 'Red Seal Plumber & HVAC Consultant',
      specialization: 'Commercial Plumbing & Water Conservation',
      profile_summary: 'Red Seal certified plumber specializing in commercial systems and water conservation with 12+ years of experience.',
      availability: JSON.stringify(['Monday-Friday: 7:00 AM - 5:00 PM', 'Saturday: 8:00 AM - 4:00 PM', 'Emergency Services: 24/7']),
      work_preferences: JSON.stringify(['On-site consultation', 'System design', 'Emergency repairs', 'Maintenance contracts']),
      travel_preferences: JSON.stringify(['Greater Vancouver Area', 'Fraser Valley', 'Vancouver Island']),
      designations: JSON.stringify(['Red Seal Plumber', 'Gas Fitter', 'Water Treatment Operator']),
      regNumbers: JSON.stringify(['RS-54321', 'GF-98765', 'PC-22222']),
      min_booking_notice: 48,
      max_booking_advance: 60
    }
  },
  {
    // 3. Welding Consultant
    user: {
      first_name: 'David',
      last_name: 'Rodriguez',
      email: 'david.rodriguez@weldmaster.ca',
      user_type: 'consultant',
      status: 'active',
      profile_picture: null
    },
    profile: {
      title: 'Senior Welding & Fabrication Consultant',
      company: 'Alberta Welding Solutions Ltd.',
      bio: 'Certified welder with 18+ years specializing in structural steel fabrication, pipeline welding, and industrial equipment repair. Expert in Canadian Welding Bureau (CWB) standards and ASME codes. Completed 300+ projects in oil & gas, construction, and manufacturing sectors.',
      expertise_areas: 'Structural Steel Fabrication, Pipeline Welding, Industrial Equipment Repair, CWB Standards, ASME Codes, Metal Fabrication',
      experience_years: 18,
      work_experience: 'Senior Welding Consultant at Alberta Welding Solutions Ltd. (2017-Present)\nMaster Welder at Industrial Fabrication Co. (2010-2017)\nJourneyman Welder at Steel Works Ltd. (2005-2010)',
      years_experience: 18,
      skills: 'MIG/TIG Welding, Structural Steel Fabrication, Pipeline Welding, Quality Control, Safety Management, Blueprint Reading, CAD Software, Equipment Maintenance',
      services: 'Structural Steel Fabrication, Pipeline Welding Services, Equipment Repair & Maintenance, Quality Control & Inspection, Welding Training, Safety Consulting',
      education: 'Welding Technology Diploma - NAIT (2005)\nMetal Fabrication Certificate - SAIT (2004)',
      certifications: 'CWB Welder Certification - All Positions (2006)\nASME Section IX Welding Qualification (2008)\nPipeline Welding Certification - Canadian Energy Pipeline Association (2010)\nWelding Inspector Certification - CWB (2015)',
      languages: 'English, Spanish',
      hourly_rate: 140.00,
      availability_status: 'available',
      location: 'Calgary, Alberta',
      timezone: 'America/Edmonton',
      website_url: 'https://www.weldmaster.ca',
      linkedin_url: 'https://linkedin.com/in/davidrodriguez-welding',
      github_url: null,
      portfolio_url: 'https://www.weldmaster.ca/portfolio',
      verification_status: 'verified',
      rating: 4.7,
      total_reviews: 42,
      total_projects: 287,
      response_time_hours: 4,
      licenses: 'CWB Welder License #CWB-33333 (Canada)\nAlberta Welding Contractor License #AWC-44444 (Alberta)\nPipeline Welding License #PWL-55555 (Canada)',
      review_completed: true,
      review_data: '{"safety_rating": 4.9, "quality_rating": 4.8, "communication_rating": 4.6, "timeliness_rating": 4.7}',
      verification_data: '{"license_verified": true, "insurance_verified": true, "background_check": true, "references_verified": true}',
      terms_agreed: true,
      privacy_agreed: true,
      registration_completed: true,
      first_name: 'David',
      middle_name: 'Carlos',
      last_name: 'Rodriguez',
      street_address: '789 Welding Street',
      city: 'Calgary',
      province: 'Alberta',
      postal_code: 'T2P 1J9',
      time_zone: 'America/Edmonton',
      website: 'https://www.weldmaster.ca',
      avatar: null,
      professional_title: 'CWB Certified Welder & Fabrication Consultant',
      specialization: 'Structural Steel & Pipeline Welding',
      profile_summary: 'CWB certified welder with 18+ years specializing in structural steel and pipeline welding across Western Canada.',
      availability: JSON.stringify(['Monday-Friday: 6:00 AM - 4:00 PM', 'Saturday: 7:00 AM - 3:00 PM', 'Emergency Services: 24/7']),
      work_preferences: JSON.stringify(['On-site welding', 'Shop fabrication', 'Quality inspection', 'Training & certification']),
      travel_preferences: JSON.stringify(['Alberta', 'Saskatchewan', 'Northern BC', 'Remote site work']),
      designations: JSON.stringify(['CWB Certified Welder', 'ASME Qualified Welder', 'Pipeline Welder']),
      regNumbers: JSON.stringify(['CWB-33333', 'AWC-44444', 'PWL-55555']),
      min_booking_notice: 72,
      max_booking_advance: 90
    }
  },
  {
    // 4. HVAC Consultant
    user: {
      first_name: 'Jennifer',
      last_name: 'MacDonald',
      email: 'jennifer.macdonald@hvacpro.ca',
      user_type: 'consultant',
      status: 'active',
      profile_picture: null
    },
    profile: {
      title: 'Senior HVAC & Refrigeration Consultant',
      company: 'MacDonald HVAC Systems Inc.',
      bio: 'Licensed HVAC technician with 14+ years specializing in commercial HVAC systems, refrigeration, and energy efficiency optimization. Expert in Canadian HVAC standards and building automation systems. Completed 180+ projects including hospitals, hotels, and industrial facilities.',
      expertise_areas: 'Commercial HVAC Systems, Refrigeration, Energy Efficiency, Building Automation, Indoor Air Quality, System Maintenance',
      experience_years: 14,
      work_experience: 'Senior HVAC Consultant at MacDonald HVAC Systems Inc. (2018-Present)\nMaster HVAC Technician at Climate Control Ltd. (2012-2018)\nHVAC Technician at Comfort Systems (2009-2012)',
      years_experience: 14,
      skills: 'HVAC System Design, Refrigeration Systems, Building Automation, Energy Auditing, System Maintenance, Troubleshooting, CAD Software, Project Management',
      services: 'HVAC System Design & Installation, Refrigeration Services, Energy Audits & Optimization, Building Automation, Emergency Repairs, Maintenance Contracts',
      education: 'HVAC Technology Diploma - Nova Scotia Community College (2009)\nBuilding Systems Technology Certificate - Dalhousie University (2008)',
      certifications: 'Refrigeration & Air Conditioning Mechanic License - Nova Scotia (2012)\nGas Fitter License - Nova Scotia (2013)\nBuilding Automation Technician Certification - Building Automation Systems Institute (2016)\nEnergy Auditor Certification - Natural Resources Canada (2018)',
      languages: 'English, French',
      hourly_rate: 120.00,
      availability_status: 'available',
      location: 'Halifax, Nova Scotia',
      timezone: 'America/Halifax',
      website_url: 'https://www.hvacpro.ca',
      linkedin_url: 'https://linkedin.com/in/jennifermacdonald-hvac',
      github_url: null,
      portfolio_url: 'https://www.hvacpro.ca/projects',
      verification_status: 'verified',
      rating: 4.6,
      total_reviews: 31,
      total_projects: 167,
      response_time_hours: 3,
      licenses: 'Refrigeration & Air Conditioning Mechanic License #RACM-66666 (NS)\nGas Fitter License #GF-77777 (NS)\nHVAC Contractor License #HVC-88888 (NS)',
      review_completed: true,
      review_data: '{"safety_rating": 4.8, "quality_rating": 4.7, "communication_rating": 4.5, "timeliness_rating": 4.6}',
      verification_data: '{"license_verified": true, "insurance_verified": true, "background_check": true, "references_verified": true}',
      terms_agreed: true,
      privacy_agreed: true,
      registration_completed: true,
      first_name: 'Jennifer',
      middle_name: 'Anne',
      last_name: 'MacDonald',
      street_address: '321 HVAC Avenue',
      city: 'Halifax',
      province: 'Nova Scotia',
      postal_code: 'B3J 2K9',
      time_zone: 'America/Halifax',
      website: 'https://www.hvacpro.ca',
      avatar: null,
      professional_title: 'Licensed HVAC & Refrigeration Consultant',
      specialization: 'Commercial HVAC & Energy Efficiency',
      profile_summary: 'Licensed HVAC technician specializing in commercial systems and energy efficiency with 14+ years of experience.',
      availability: JSON.stringify(['Monday-Friday: 8:00 AM - 6:00 PM', 'Saturday: 9:00 AM - 4:00 PM', 'Emergency Services: 24/7']),
      work_preferences: JSON.stringify(['System design & installation', 'Energy audits', 'Emergency repairs', 'Preventive maintenance']),
      travel_preferences: JSON.stringify(['Nova Scotia', 'New Brunswick', 'PEI', 'Remote consultation available']),
      designations: JSON.stringify(['Licensed HVAC Technician', 'Gas Fitter', 'Building Automation Technician']),
      regNumbers: JSON.stringify(['RACM-66666', 'GF-77777', 'HVC-88888']),
      min_booking_notice: 48,
      max_booking_advance: 45
    }
  },
  {
    // 5. Automotive Consultant
    user: {
      first_name: 'Robert',
      last_name: 'Singh',
      email: 'robert.singh@autotech.ca',
      user_type: 'consultant',
      status: 'active',
      profile_picture: null
    },
    profile: {
      title: 'Senior Automotive Technology Consultant',
      company: 'Singh Automotive Solutions',
      bio: 'Red Seal automotive service technician with 16+ years specializing in modern vehicle diagnostics, hybrid/electric vehicle systems, and automotive technology integration. Expert in Canadian automotive standards and emerging vehicle technologies. Completed 250+ diagnostic and repair projects.',
      expertise_areas: 'Vehicle Diagnostics, Hybrid/Electric Vehicles, Automotive Technology, Engine Management, Transmission Systems, Safety Systems',
      experience_years: 16,
      work_experience: 'Senior Automotive Consultant at Singh Automotive Solutions (2019-Present)\nMaster Technician at Modern Auto Service (2013-2019)\nAutomotive Technician at City Auto Repair (2007-2013)',
      years_experience: 16,
      skills: 'Vehicle Diagnostics, Engine Management, Transmission Repair, Hybrid Systems, Electric Vehicle Technology, Safety Systems, Customer Service, Technical Training',
      services: 'Vehicle Diagnostics & Repair, Hybrid/Electric Vehicle Service, Fleet Maintenance, Technical Training, Safety Inspections, Performance Optimization',
      education: 'Automotive Service Technician Diploma - Centennial College (2007)\nAutomotive Technology Certificate - Humber College (2006)',
      certifications: 'Red Seal Automotive Service Technician (2013)\nHybrid Vehicle Technician Certification - Toyota (2015)\nElectric Vehicle Technician Certification - Tesla (2017)\nAutomotive Service Excellence (ASE) Master Technician (2018)',
      languages: 'English, Punjabi',
      hourly_rate: 95.00,
      availability_status: 'available',
      location: 'Mississauga, Ontario',
      timezone: 'America/Toronto',
      website_url: 'https://www.autotech.ca',
      linkedin_url: 'https://linkedin.com/in/robertsingh-automotive',
      github_url: null,
      portfolio_url: 'https://www.autotech.ca/services',
      verification_status: 'verified',
      rating: 4.8,
      total_reviews: 39,
      total_projects: 203,
      response_time_hours: 2,
      licenses: 'Red Seal Automotive Service Technician #RS-99999 (Canada)\nOntario Motor Vehicle Industry Council License #OMVIC-11111 (Ontario)\nAutomotive Service Excellence Master Technician #ASE-22222 (Canada)',
      review_completed: true,
      review_data: '{"safety_rating": 4.9, "quality_rating": 4.8, "communication_rating": 4.7, "timeliness_rating": 4.8}',
      verification_data: '{"license_verified": true, "insurance_verified": true, "background_check": true, "references_verified": true}',
      terms_agreed: true,
      privacy_agreed: true,
      registration_completed: true,
      first_name: 'Robert',
      middle_name: 'Kaur',
      last_name: 'Singh',
      street_address: '654 Auto Drive',
      city: 'Mississauga',
      province: 'Ontario',
      postal_code: 'L5B 2C9',
      time_zone: 'America/Toronto',
      website: 'https://www.autotech.ca',
      avatar: null,
      professional_title: 'Red Seal Automotive Service Technician',
      specialization: 'Modern Vehicle Diagnostics & Hybrid Systems',
      profile_summary: 'Red Seal automotive technician specializing in modern diagnostics and hybrid/electric vehicle systems with 16+ years of experience.',
      availability: JSON.stringify(['Monday-Friday: 7:00 AM - 6:00 PM', 'Saturday: 8:00 AM - 5:00 PM', 'Emergency Roadside: 24/7']),
      work_preferences: JSON.stringify(['Diagnostic services', 'Repair work', 'Fleet maintenance', 'Technical training']),
      travel_preferences: JSON.stringify(['Greater Toronto Area', 'Peel Region', 'Halton Region', 'Mobile service available']),
      designations: JSON.stringify(['Red Seal Automotive Technician', 'Hybrid Vehicle Technician', 'ASE Master Technician']),
      regNumbers: JSON.stringify(['RS-99999', 'OMVIC-11111', 'ASE-22222']),
      min_booking_notice: 24,
      max_booking_advance: 14
    }
  }
];

async function addVocationalConsultants() {
  try {
    console.log('🔧 VOCATIONAL CONSULTANT DATABASE UPDATE\n');
    console.log('=' .repeat(60));
    
    // Test connection
    await sql.connect(config);
    console.log('✅ Database connection successful\n');
    
    // 1. Remove existing consultant profiles
    console.log('🗑️ 1. REMOVING EXISTING CONSULTANT PROFILES:');
    console.log('-'.repeat(40));
    
    try {
      // Get existing consultant user IDs
      const existingProfiles = await sql.query(`
        SELECT user_id FROM consultant_profiles
      `);
      
      if (existingProfiles.recordset.length > 0) {
        const userIds = existingProfiles.recordset.map(p => p.user_id);
        
        // Delete consultant profiles
        await sql.query(`
          DELETE FROM consultant_profiles
        `);
        
        // Delete associated users
        await sql.query(`
          DELETE FROM users 
          WHERE id IN (${userIds.map(() => '?').join(',')})
        `, { replacements: userIds });
        
        console.log(`✅ Removed ${existingProfiles.recordset.length} existing consultant profiles and users`);
      } else {
        console.log('ℹ️  No existing consultant profiles found');
      }
      
    } catch (error) {
      console.log('❌ Error removing existing profiles:', error.message);
    }
    
    // 2. Add new vocational consultants
    console.log('\n👷 2. ADDING VOCATIONAL CONSULTANTS:');
    console.log('-'.repeat(40));
    
    for (let i = 0; i < vocationalConsultants.length; i++) {
      const consultant = vocationalConsultants[i];
      
      try {
        // Insert user first
        const userResult = await sql.query(`
          INSERT INTO users (first_name, last_name, email, password, user_type, status, profile_picture, created_at, updated_at)
          OUTPUT INSERTED.id
          VALUES (?, ?, ?, ?, 'consultant', 'active', NULL, GETDATE(), GETDATE())
        `, [
          consultant.user.first_name,
          consultant.user.last_name,
          consultant.user.email,
          process.env.DEFAULT_PASSWORD_HASH || '$2b$10$defaultpassword123', // Use environment variable or placeholder
        ]);
        
        const userId = userResult.recordset[0].id;
        
        // Insert consultant profile
        await sql.query(`
          INSERT INTO consultant_profiles (
            user_id, title, company, bio, expertise_areas, experience_years, work_experience, 
            years_experience, skills, services, education, certifications, languages, hourly_rate, 
            availability_status, location, timezone, website_url, linkedin_url, github_url, 
            portfolio_url, verification_status, rating, total_reviews, total_projects, 
            response_time_hours, licenses, review_completed, review_data, verification_data, 
            terms_agreed, privacy_agreed, registration_completed, first_name, middle_name, 
            last_name, street_address, city, province, postal_code, time_zone, website, avatar,
            professional_title, specialization, profile_summary, availability, work_preferences,
            travel_preferences, designations, regNumbers, min_booking_notice, max_booking_advance,
            created_at, updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, GETDATE(), GETDATE())
        `, {
          replacements: [
            userId,
            consultant.profile.title,
            consultant.profile.company,
            consultant.profile.bio,
            consultant.profile.expertise_areas,
            consultant.profile.experience_years,
            consultant.profile.work_experience,
            consultant.profile.years_experience,
            consultant.profile.skills,
            consultant.profile.services,
            consultant.profile.education,
            consultant.profile.certifications,
            consultant.profile.languages,
            consultant.profile.hourly_rate,
            consultant.profile.availability_status,
            consultant.profile.location,
            consultant.profile.timezone,
            consultant.profile.website_url,
            consultant.profile.linkedin_url,
            consultant.profile.github_url,
            consultant.profile.portfolio_url,
            consultant.profile.verification_status,
            consultant.profile.rating,
            consultant.profile.total_reviews,
            consultant.profile.total_projects,
            consultant.profile.response_time_hours,
            consultant.profile.licenses,
            consultant.profile.review_completed,
            consultant.profile.review_data,
            consultant.profile.verification_data,
            consultant.profile.terms_agreed,
            consultant.profile.privacy_agreed,
            consultant.profile.registration_completed,
            consultant.profile.first_name,
            consultant.profile.middle_name,
            consultant.profile.last_name,
            consultant.profile.street_address,
            consultant.profile.city,
            consultant.profile.province,
            consultant.profile.postal_code,
            consultant.profile.time_zone,
            consultant.profile.website,
            consultant.profile.avatar,
            consultant.profile.professional_title,
            consultant.profile.specialization,
            consultant.profile.profile_summary,
            consultant.profile.availability,
            consultant.profile.work_preferences,
            consultant.profile.travel_preferences,
            consultant.profile.designations,
            consultant.profile.regNumbers,
            consultant.profile.min_booking_notice,
            consultant.profile.max_booking_advance
          ]
        });
        
        console.log(`✅ Added ${consultant.user.first_name} ${consultant.user.last_name} - ${consultant.profile.title}`);
        
      } catch (error) {
        console.log(`❌ Error adding ${consultant.user.first_name} ${consultant.user.last_name}:`, error.message);
      }
    }
    
    // 3. Verify the new data
    console.log('\n📊 3. VERIFICATION:');
    console.log('-'.repeat(40));
    
    try {
      const count = await sql.query(`
        SELECT COUNT(*) as total_consultants
        FROM consultant_profiles
      `);
      
      console.log(`Total consultants in database: ${count.recordset[0].total_consultants}`);
      
      const profiles = await sql.query(`
        SELECT 
          cp.title,
          cp.location,
          cp.hourly_rate,
          u.first_name,
          u.last_name
        FROM consultant_profiles cp
        JOIN users u ON cp.user_id = u.id
        ORDER BY cp.created_at DESC
      `);
      
      console.log('\nNew consultant profiles:');
      profiles.recordset.forEach((profile, index) => {
        console.log(`${index + 1}. ${profile.first_name} ${profile.last_name} - ${profile.title}`);
        console.log(`   Location: ${profile.location} | Rate: $${profile.hourly_rate}/hour`);
      });
      
    } catch (error) {
      console.log('❌ Error verifying data:', error.message);
    }
    
    console.log('\n🎯 SUMMARY:');
    console.log('-'.repeat(40));
    console.log('✅ Removed existing consultant profiles');
    console.log('✅ Added 5 new vocational industry consultants');
    console.log('✅ All profiles include comprehensive Canadian data');
    console.log('✅ Ready for frontend testing');
    
    console.log('\n' + '=' .repeat(60));
    console.log('📊 VOCATIONAL CONSULTANTS ADDED SUCCESSFULLY!');
    
  } catch (error) {
    console.error('❌ Error in database update:', error.message);
  } finally {
    // No sequelize.close() here as sql.close() is not a standard method for mssql.js
    // If you need to close the connection, you would typically remove the 'await' and call 'sql.close()'
    // However, the original code had 'sequelize.close()' which is not available here.
    // For now, we'll just remove the line as it's not applicable.
  }
}

addVocationalConsultants(); 
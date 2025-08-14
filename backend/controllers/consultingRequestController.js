const { ConsultingRequest, OrganizationProfile, User, RequestApplication, ConsultantProfile } = require('../models');
const { Op } = require('sequelize');
const path = require('path');

// Create a new consulting request
const createRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Check if user has an organization profile
    const orgProfile = await OrganizationProfile.findOne({
      where: { user_id: userId }
    });

    if (!orgProfile) {
      return res.status(400).json({
        success: false,
        message: 'Organization profile required to post requests'
      });
    }

    const {
      project_title,
      consulting_type,
      description,
      expertise_level,
      duration,
      budget_type,
      budget_min,
      budget_max,
      work_modes,
      location,
      application_deadline,
      contact_person,
      contact_email,
      contact_phone,
      communication_method,
      status = 'open',
      required_expertise,
      engagement_type,
      start_date,
      end_date,
      currency,
      nda_required,
      payment_terms,
      additional_terms,
      team_environment
    } = req.body;

    // Handle file uploads from multer
    const uploadedFiles = req.files || [];
    
    // Separate attachments and NDA file based on original filename patterns
    const attachments = uploadedFiles.filter(file => !file.originalname.toLowerCase().includes('nda'));
    const ndaFiles = uploadedFiles.filter(file => file.originalname.toLowerCase().includes('nda'));
    const ndaFile = ndaFiles.length > 0 ? ndaFiles[0] : null;

    // Debug log the received data
    console.log('Received request data:', req.body);
    console.log('Received files:', uploadedFiles);
    console.log('Attachments count:', attachments.length);
    console.log('NDA file:', ndaFile ? ndaFile.filename : 'No NDA file');

    // Validate required fields
    const missingFields = [];
    if (!project_title) missingFields.push('project_title');
    if (!consulting_type) missingFields.push('consulting_type');
    if (!description) missingFields.push('description');
    if (!expertise_level) missingFields.push('expertise_level');
    if (!duration) missingFields.push('duration');
    if (!budget_type) missingFields.push('budget_type');
    if (!application_deadline) missingFields.push('application_deadline');
    if (!contact_person) missingFields.push('contact_person');
    if (!contact_email) missingFields.push('contact_email');
    if (!contact_phone) missingFields.push('contact_phone');
    if (!communication_method) missingFields.push('communication_method');

    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`,
        missingFields
      });
    }

    // Convert workModes array to string if it's an array
    const workModesString = Array.isArray(work_modes) ? work_modes.join(',') : work_modes;

    // Process file information from multer
    const attachmentsInfo = attachments.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      path: file.path
    }));
    
    const ndaFileInfo = ndaFile ? {
      filename: ndaFile.filename,
      originalName: ndaFile.originalname,
      size: ndaFile.size,
      mimetype: ndaFile.mimetype,
      path: ndaFile.path
    } : null;

    const consultingRequest = await ConsultingRequest.create({
      organization_id: userId,
      project_title: project_title,
      consulting_type: consulting_type,
      description,
      expertise_level: expertise_level,
      duration,
      budget_type: budget_type,
      budget_min: budget_min ? parseFloat(budget_min) : null,
      budget_max: budget_max ? parseFloat(budget_max) : null,
      work_modes: workModesString,
      location: location || null,
      application_deadline: new Date(application_deadline),
      contact_person: contact_person,
      contact_email: contact_email,
      contact_phone: contact_phone,
      communication_method: communication_method,
      status,
      // New fields
      required_expertise: required_expertise,
      engagement_type: engagement_type,
      start_date: start_date ? new Date(start_date) : null,
      end_date: end_date ? new Date(end_date) : null,
      currency: currency,
      nda_required: nda_required,
      payment_terms: payment_terms,
      additional_terms: additional_terms || '',
      team_environment: team_environment || '',
      attachments: attachmentsInfo.length > 0 ? JSON.stringify(attachmentsInfo) : null,
      nda_file: ndaFileInfo ? JSON.stringify(ndaFileInfo) : null
    });

    res.status(201).json({
      success: true,
      message: 'Consulting request created successfully',
      data: { request: consultingRequest },
      files: {
        attachments: attachments.map(file => ({
          filename: file.filename,
          path: file.path,
          url: `/api/consulting-requests/files/${file.filename}`
        })),
        ndaFile: ndaFile ? {
          filename: ndaFile.filename,
          path: ndaFile.path,
          url: `/api/consulting-requests/files/${ndaFile.filename}`
        } : null
      }
    });

  } catch (error) {
    console.error('Error creating consulting request:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      sql: error.sql,
      parameters: error.parameters,
      original: error.original
    });
    res.status(500).json({
      success: false,
      message: 'Failed to create consulting request',
      error: error.message
    });
  }
};

// Get all requests for an organization
const getOrganizationRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const whereClause = { organization_id: userId };
    if (status) {
      whereClause.status = status;
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // First try to get requests with applications count
    let requestsWithApplicationCount;
    let totalCount;
    
    try {
      console.log('Fetching requests with applications...');
      const { count, rows } = await ConsultingRequest.findAndCountAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset,
        include: [{
          model: RequestApplication,
          as: 'applications',
          attributes: ['id', 'status'],
          required: false // LEFT JOIN to include requests with 0 applications
        }]
      });

      totalCount = count;
      console.log(`Found ${rows.length} requests`);
      
      // Add application count to each request
      requestsWithApplicationCount = rows.map(request => {
        const requestData = request.toJSON();
        const applicationCount = request.applications ? request.applications.length : 0;
        console.log(`Request ${request.id} has ${applicationCount} applications`);
        requestData.applicationCount = applicationCount;
        return requestData;
      });
      
    } catch (includeError) {
      console.error('Error including applications, falling back to simple query:', includeError);
      
      // Fallback: Get requests without applications and manually count
      const { count, rows } = await ConsultingRequest.findAndCountAll({
        where: whereClause,
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: offset
      });
      
      totalCount = count;
      
      // Manually count applications for each request
      requestsWithApplicationCount = await Promise.all(
        rows.map(async (request) => {
          const requestData = request.toJSON();
          try {
            const applicationCount = await RequestApplication.count({ 
              where: { consulting_request_id: request.id } 
            });
            requestData.applicationCount = applicationCount;
            console.log(`Request ${request.id} has ${applicationCount} applications (manual count)`);
          } catch (countError) {
            console.error(`Error counting applications for request ${request.id}:`, countError);
            requestData.applicationCount = 0;
          }
          return requestData;
        })
      );
    }

    res.json({
      success: true,
      data: {
        requests: requestsWithApplicationCount,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalCount / parseInt(limit)),
          totalRequests: totalCount,
          hasMore: offset + parseInt(limit) < totalCount
        }
      }
    });

  } catch (error) {
    console.error('Error fetching organization requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
      error: error.message
    });
  }
};

// Get a single request by ID
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await ConsultingRequest.findOne({
      where: { 
        id: id,
        organization_id: userId 
      }
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    // Parse JSON fields for frontend
    if (request.attachments) {
      try {
        request.attachments = JSON.parse(request.attachments);
      } catch (e) {
        request.attachments = [];
      }
    }
    
    if (request.nda_file) {
      try {
        request.nda_file = JSON.parse(request.nda_file);
      } catch (e) {
        request.nda_file = null;
      }
    }

    res.json({
      success: true,
      data: { request }
    });

  } catch (error) {
    console.error('Error fetching request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request',
      error: error.message
    });
  }
};

// Update a consulting request
const updateRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await ConsultingRequest.findOne({
      where: { 
        id: id,
        organization_id: userId 
      }
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    const {
      project_title,
      consulting_type,
      description,
      expertise_level,
      duration,
      budget_type,
      budget_min,
      budget_max,
      work_modes,
      location,
      application_deadline,
      contact_person,
      contact_email,
      contact_phone,
      communication_method,
      status,
      required_expertise,
      engagement_type,
      start_date,
      end_date,
      currency,
      nda_required,
      payment_terms,
      additional_terms,
      team_environment
    } = req.body;

    // Convert workModes array to string if it's an array
    const workModesString = Array.isArray(work_modes) ? work_modes.join(',') : work_modes;

    await request.update({
      project_title: project_title || request.project_title,
      consulting_type: consulting_type || request.consulting_type,
      description: description || request.description,
      expertise_level: expertise_level || request.expertise_level,
      duration: duration || request.duration,
      budget_type: budget_type || request.budget_type,
      budget_min: budget_min ? parseFloat(budget_min) : request.budget_min,
      budget_max: budget_max ? parseFloat(budget_max) : request.budget_max,
      work_modes: workModesString || request.work_modes,
      location: location !== undefined ? location : request.location,
      application_deadline: application_deadline ? new Date(application_deadline) : request.application_deadline,
      contact_person: contact_person || request.contact_person,
      contact_email: contact_email || request.contact_email,
      contact_phone: contact_phone || request.contact_phone,
      communication_method: communication_method || request.communication_method,
      status: status || request.status,
      // New fields
      required_expertise: required_expertise !== undefined ? required_expertise : request.required_expertise,
      engagement_type: engagement_type || request.engagement_type,
      start_date: start_date ? new Date(start_date) : request.start_date,
      end_date: end_date ? new Date(end_date) : request.end_date,
      currency: currency || request.currency,
      nda_required: nda_required !== undefined ? nda_required : request.nda_required,
      payment_terms: payment_terms || request.payment_terms,
      additional_terms: additional_terms !== undefined ? additional_terms : request.additional_terms,
      team_environment: team_environment !== undefined ? team_environment : request.team_environment,
      updated_at: new Date()
    });

    // Handle file uploads from multer
    const uploadedFiles = req.files || [];
    
    // Update file information if new files are uploaded
    if (uploadedFiles.length > 0) {
      // Separate attachments and NDA file based on original filename patterns
      const attachments = uploadedFiles.filter(file => !file.originalname.toLowerCase().includes('nda'));
      const ndaFiles = uploadedFiles.filter(file => file.originalname.toLowerCase().includes('nda'));
      const ndaFile = ndaFiles.length > 0 ? ndaFiles[0] : null;
      
      const attachmentsInfo = attachments.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        path: file.path
      }));
      
      const ndaFileInfo = ndaFile ? {
        filename: ndaFile.filename,
        originalName: ndaFile.originalname,
        size: ndaFile.size,
        mimetype: ndaFile.mimetype,
        path: ndaFile.path
      } : null;

      // Update with new file information
      await request.update({
        attachments: attachmentsInfo.length > 0 ? JSON.stringify(attachmentsInfo) : request.attachments,
        nda_file: ndaFileInfo ? JSON.stringify(ndaFileInfo) : request.nda_file
      });
    }

    // Reload to get updated data
    await request.reload();

    res.json({
      success: true,
      message: 'Request updated successfully',
      data: { request }
    });

  } catch (error) {
    console.error('Error updating request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update request',
      error: error.message
    });
  }
};

// Delete a consulting request
const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const request = await ConsultingRequest.findOne({
      where: { 
        id: id,
        organization_id: userId 
      }
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    await request.destroy();

    res.json({
      success: true,
      message: 'Request deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete request',
      error: error.message
    });
  }
};

// Get all public requests (for consultants to browse)
const getPublicRequests = async (req, res) => {
  try {
    const { 
      consultingType, 
      expertiseLevel, 
      budgetMin, 
      budgetMax, 
      workModes,
      page = 1, 
      limit = 10 
    } = req.query;

    const whereClause = { 
      status: 'open',
      application_deadline: {
        [Op.gte]: new Date()
      }
    };

    if (consultingType) {
      whereClause.consulting_type = consultingType;
    }

    if (expertiseLevel) {
      whereClause.expertise_level = expertiseLevel;
    }

    if (budgetMin) {
      whereClause.budget_min = {
        [Op.gte]: parseFloat(budgetMin)
      };
    }

    if (budgetMax) {
      whereClause.budget_max = {
        [Op.lte]: parseFloat(budgetMax)
      };
    }

    if (workModes) {
      whereClause.work_modes = {
        [Op.like]: `%${workModes}%`
      };
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await ConsultingRequest.findAndCountAll({
      where: whereClause,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: offset
    });

    res.json({
      success: true,
      data: {
        requests: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / parseInt(limit)),
          totalRequests: count,
          hasMore: offset + parseInt(limit) < count
        }
      }
    });

  } catch (error) {
    console.error('Error fetching public requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
      error: error.message
    });
  }
};

// Save request as draft
const saveDraft = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Check if user has an organization profile
    const orgProfile = await OrganizationProfile.findOne({
      where: { user_id: userId }
    });

    if (!orgProfile) {
      return res.status(400).json({
        success: false,
        message: 'Organization profile required to save drafts'
      });
    }

    const requestData = {
      ...req.body,
      organization_id: userId,
      status: 'draft'
    };

    // Convert workModes array to string if it's an array
    if (requestData.workModes && Array.isArray(requestData.workModes)) {
      requestData.work_modes = requestData.workModes.join(',');
      delete requestData.workModes;
    }

    // Convert field names to match database schema
    const mappedData = {
      organization_id: requestData.organization_id,
      project_title: requestData.projectTitle,
      consulting_type: requestData.consultingType,
      description: requestData.description,
      expertise_level: requestData.expertiseLevel,
      duration: requestData.duration,
      budget_type: requestData.budgetType,
      budget_min: requestData.budgetMin ? parseFloat(requestData.budgetMin) : null,
      budget_max: requestData.budgetMax ? parseFloat(requestData.budgetMax) : null,
      work_modes: requestData.work_modes,
      location: requestData.location,
      application_deadline: requestData.applicationDeadline ? new Date(requestData.applicationDeadline) : null,
      contact_person: requestData.contactPerson,
      contact_email: requestData.contactEmail,
      contact_phone: requestData.contactPhone,
      communication_method: requestData.communicationMethod,
      status: 'draft'
    };

    const consultingRequest = await ConsultingRequest.create(mappedData);

    res.status(201).json({
      success: true,
      message: 'Draft saved successfully',
      data: { request: consultingRequest }
    });

  } catch (error) {
    console.error('Error saving draft:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save draft',
      error: error.message
    });
  }
};

const getAllConsultingRequests = async (req, res) => {
  try {
    console.log('getAllConsultingRequests called with query:', req.query);
    
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      sortBy = 'created_at', 
      sortOrder = 'desc' 
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {
      status: 'open',
      ...(search && {
        [Op.or]: [
          { project_title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { consulting_type: { [Op.iLike]: `%${search}%` } }
        ]
      })
    };

    // Simple query without associations for now
    console.log('Fetching consulting requests...');
    const { count, rows } = await ConsultingRequest.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    console.log('Query successful! Count:', count, 'Rows:', rows.length);

    // Add mock organization data to test frontend
    const requestsWithOrgs = rows.map(request => ({
      ...request.toJSON(),
      organization: {
        id: request.organization_id,
        name: `Organization ${request.organization_id}`,
        email: `org${request.organization_id}@example.com`,
        profile_image: null,
        organizationProfile: {
          id: 1,
          company_name: `Company ${request.organization_id}`,
          industry: 'Technology',
          company_size: '50-100'
        }
      }
    }));

    res.json({
      success: true,
      data: {
        requests: requestsWithOrgs,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching all consulting requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consulting requests',
      error: error.message
    });
  }
};


// Placeholder functions for missing route handlers
const getFeaturedRequests = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getFeaturedRequests' });
};

const getRequestsBySkills = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRequestsBySkills' });
};

const getPublicRequestById = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getPublicRequestById' });
};

const getOrganizationDrafts = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getOrganizationDrafts' });
};

const updateRequestStatus = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateRequestStatus' });
};

const getAvailableRequests = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getAvailableRequests' });
};

const applyToRequest = async (req, res) => {
  try {
    console.log('🔵 applyToRequest called');
    console.log('📋 Request params:', req.params);
    console.log('📋 Request body:', req.body);
    console.log('👤 User info:', { id: req.user.id, role: req.user.role });
    
    const { id } = req.params;
    const consultantId = req.user.id;
    const { 
      proposal_text, 
      proposed_rate, 
      estimated_duration 
    } = req.body;

    console.log('📝 Extracted data:', { id, consultantId, proposal_text, proposed_rate, estimated_duration });

    // Check if consulting request exists and is open
    console.log('🔍 Looking for consulting request with ID:', id);
    const consultingRequest = await ConsultingRequest.findOne({
      where: { 
        id: id,
        status: 'open',
        application_deadline: {
          [Op.gte]: new Date()
        }
      }
    });
    
    console.log('🔍 Found consulting request:', consultingRequest ? 'Yes' : 'No');
    if (consultingRequest) {
      console.log('📊 Request details:', {
        id: consultingRequest.id,
        organization_id: consultingRequest.organization_id,
        status: consultingRequest.status,
        application_deadline: consultingRequest.application_deadline
      });
    }

    if (!consultingRequest) {
      console.log('❌ Request not found - returning 404');
      return res.status(404).json({
        success: false,
        message: 'Consulting request not found or no longer accepting applications'
      });
    }

    // Check if consultant has already applied
    console.log('🔍 Checking for existing application...');
    const existingApplication = await RequestApplication.findOne({
      where: {
        consulting_request_id: id,
        consultant_id: consultantId
      }
    });
    console.log('📋 Existing application found:', existingApplication ? 'Yes' : 'No');

    if (existingApplication) {
      console.log('❌ User already applied - returning 400');
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this request'
      });
    }

    // Check if consultant is trying to apply to their own request
    console.log('🔍 Checking ownership: consultant_id =', consultantId, ', organization_id =', consultingRequest.organization_id);
    if (consultingRequest.organization_id === consultantId) {
      console.log('❌ Cannot apply to own request - returning 400');
      return res.status(400).json({
        success: false,
        message: 'You cannot apply to your own consulting request'
      });
    }

    // Validate required fields
    console.log('🔍 Validating required fields:', {
      proposal_text: proposal_text ? 'Present' : 'Missing',
      proposed_rate: proposed_rate ? 'Present' : 'Missing',
      estimated_duration: estimated_duration ? 'Present' : 'Missing'
    });
    if (!proposal_text || !proposed_rate || !estimated_duration) {
      console.log('❌ Missing required fields - returning 400');
      return res.status(400).json({
        success: false,
        message: 'Proposal text, proposed rate, and estimated duration are required'
      });
    }

    // Create the application
    console.log('💾 Creating application with data:', {
      consulting_request_id: id,
      consultant_id: consultantId,
      proposal_text,
      proposed_rate: parseFloat(proposed_rate),
      estimated_duration,
      status: 'pending'
    });
    
    const application = await RequestApplication.create({
      consulting_request_id: id,
      consultant_id: consultantId,
      proposal_text,
      proposed_rate: parseFloat(proposed_rate),
      estimated_duration,
      status: 'pending',
      submitted_at: new Date()
    });
    
    console.log('✅ Application created successfully:', application.id);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application }
    });

  } catch (error) {
    console.error('Error applying to request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit application',
      error: error.message
    });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const consultantId = req.user.id;
    console.log('🔍 Getting applications for consultant:', consultantId);
    
    // Get all applications for this consultant with consulting request details
    const applications = await RequestApplication.findAll({
      where: {
        consultant_id: consultantId
      },
      include: [
        {
          model: ConsultingRequest,
          as: 'consultingRequest',
          attributes: [
            'id',
            'project_title',
            'consulting_type',
            'description',
            'budget_min',
            'budget_max',
            'currency',
            'location',
            'organization_id'
          ],
          include: [
            {
              model: User,
              as: 'organization',
              attributes: ['id', 'first_name', 'last_name', 'email'],
              include: [
                {
                  model: OrganizationProfile,
                  as: 'organizationProfile',
                  attributes: ['company_name', 'industry']
                }
              ]
            }
          ]
        }
      ],
      order: [['submitted_at', 'DESC']]
    });
    
    console.log(`📋 Found ${applications.length} applications for consultant ${consultantId}`);
    
    res.json({
      success: true,
      data: {
        applications: applications
      }
    });
    
  } catch (error) {
    console.error('Error fetching consultant applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
      error: error.message
    });
  }
};

const updateApplication = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateApplication' });
};

const withdrawApplication = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: withdrawApplication' });
};

// Check if user has applied to a specific request
const checkApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params; // consulting request id
    const consultantId = req.user.id;

    // Check if consultant has applied to this request
    const existingApplication = await RequestApplication.findOne({
      where: {
        consulting_request_id: id,
        consultant_id: consultantId
      }
    });

    res.status(200).json({
      success: true,
      data: {
        hasApplied: !!existingApplication,
        application: existingApplication || null
      }
    });

  } catch (error) {
    console.error('Error checking application status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check application status',
      error: error.message
    });
  }
};

const getRequestApplications = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // First, verify the consulting request exists
    const consultingRequest = await ConsultingRequest.findOne({
      where: { id: id }
    });

    if (!consultingRequest) {
      return res.status(404).json({
        success: false,
        message: 'Consulting request not found'
      });
    }

    // Check authorization - only the organization that owns the request can view applications
    if (userRole === 'organization' && consultingRequest.organization_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view applications for this request'
      });
    }

    // If user is a consultant, they shouldn't be able to view other applicants
    if (userRole === 'consultant') {
      return res.status(403).json({
        success: false,
        message: 'Consultants cannot view applications for requests'
      });
    }

    // Get all applications for this request with consultant details
    const applications = await RequestApplication.findAll({
      where: {
        consulting_request_id: id
      },
      include: [
        {
          model: User,
          as: 'consultant',
          attributes: ['id', 'first_name', 'last_name', 'profile_picture'],
          include: [
            {
              model: ConsultantProfile,
              as: 'consultantProfile',
              attributes: [
                'bio',
                'skills',
                'expertise_areas',
                'hourly_rate',
                'years_experience',
                'location',
                'availability',
                'portfolio_url',
                'linkedin_url'
              ]
            }
          ]
        }
      ],
      order: [['submitted_at', 'DESC']]
    });

    // Format the response data
    const formattedApplications = applications.map(application => {
      const consultant = application.consultant;
      const profile = consultant?.consultantProfile;

      return {
        id: application.id,
        proposal_text: application.proposal_text,
        proposed_rate: application.proposed_rate,
        estimated_duration: application.estimated_duration,
        status: application.status,
        submitted_at: application.submitted_at,
        updated_at: application.updated_at,
        consultant: {
          id: consultant.id,
          name: `${consultant.first_name} ${consultant.last_name}`,
          first_name: consultant.first_name,
          last_name: consultant.last_name,
          profile_image: consultant.profile_picture,
          bio: profile?.bio,
          skills: profile?.skills,
          expertise_areas: profile?.expertise_areas,
          hourly_rate: profile?.hourly_rate,
          years_experience: profile?.years_experience,
          location: profile?.location,
          availability: profile?.availability,
          portfolio_url: profile?.portfolio_url,
          linkedin_url: profile?.linkedin_url
        }
      };
    });

    res.json({
      success: true,
      data: {
        applications: formattedApplications,
        total_count: formattedApplications.length,
        request_info: {
          id: consultingRequest.id,
          project_title: consultingRequest.project_title,
          status: consultingRequest.status
        }
      }
    });

  } catch (error) {
    console.error('Error fetching request applications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
      error: error.message
    });
  }
};

const bookmarkRequest = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: bookmarkRequest' });
};

const removeBookmark = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: removeBookmark' });
};

const getMyBookmarks = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getMyBookmarks' });
};

const moderateRequest = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: moderateRequest' });
};

module.exports = {
  createRequest,
  getOrganizationRequests,
  getRequestById,
  updateRequest,
  deleteRequest,
  getPublicRequests,
  saveDraft,
  getAllConsultingRequests,
  getFeaturedRequests,
  getRequestsBySkills,
  getPublicRequestById,
  getOrganizationDrafts,
  updateRequestStatus,
  getAvailableRequests,
  applyToRequest,
  checkApplicationStatus,
  getMyApplications,
  updateApplication,
  withdrawApplication,
  getRequestApplications,
  bookmarkRequest,
  removeBookmark,
  getMyBookmarks,
  moderateRequest
};

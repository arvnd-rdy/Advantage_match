const { OrganizationProfile, User } = require('../models');
const { Op } = require('sequelize');

// Get organization profile by user ID
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log('🔍 Searching for organization profile with userId:', userId);
    
    const profile = await OrganizationProfile.findOne({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'profile_picture', 'phone']
        }
      ]
    });

    console.log('📊 Raw profile data from database:', JSON.stringify(profile, null, 2));
    console.log('📊 Profile found:', !!profile);
    
    if (profile) {
      console.log('📊 Profile details:');
      console.log('   - ID:', profile.id);
      console.log('   - User ID:', profile.user_id);
      console.log('   - Company Name:', profile.company_name);
      console.log('   - Company Size:', profile.company_size);
      console.log('   - Industry:', profile.industry);
      console.log('   - Website URL:', profile.website_url);
      console.log('   - Logo URL:', profile.logo_url);
      console.log('   - Description:', profile.description);
      console.log('   - User data:', profile.user ? {
        id: profile.user.id,
        first_name: profile.user.first_name,
        last_name: profile.user.last_name,
        email: profile.user.email
      } : 'No user data');
    }

    if (!profile) {
      console.log('❌ No organization profile found for userId:', userId);
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    // Transform the profile data to match frontend expectations
    const transformedProfile = {
      ...profile.toJSON(),
      // Map field names to match frontend expectations
      website: profile.website_url,
      logo_url: profile.logo_url,
      
      // Use job_description as fallback for description if description is null
      description: profile.description || profile.job_description || null,
      
      // Parse JSON fields
      service_areas: profile.consulting_types_3a ? JSON.parse(profile.consulting_types_3a) : [],
      consulting_types: profile.consulting_types_3a ? JSON.parse(profile.consulting_types_3a) : [],
      work_modes: profile.work_mode_preferences ? JSON.parse(profile.work_mode_preferences) : [],
      communication_preferences: profile.communication_preferences ? JSON.parse(profile.communication_preferences) : [],
      contacts: profile.contacts ? JSON.parse(profile.contacts) : [],
      
      // Parse location data
      ...(profile.office_locations ? JSON.parse(profile.office_locations) : {}),
      
      // Map budget fields
      budget_value: profile.budget_amount?.toString() || '',
      currency: profile.budget_currency || '',
      duration: profile.engagement_duration || '',
      expertise_level: profile.required_expertise_level || '',
      
      // Parse budget details if available
      ...(profile.budget_details ? JSON.parse(profile.budget_details) : {}),
    };
    
    const responseData = {
      success: true,
      data: { profile: transformedProfile }
    };
    
    console.log('📤 Sending transformed response data:', JSON.stringify(responseData, null, 2));
    
    res.json(responseData);

  } catch (error) {
    console.error('Get organization profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization profile',
      error: error.message
    });
  }
};

// Get public organization profile
exports.getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await OrganizationProfile.findOne({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'profile_picture'],
          where: { status: 'active' }
        }
      ]
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    res.json({
      success: true,
      data: { profile }
    });

  } catch (error) {
    console.error('Get public organization profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organization profile',
      error: error.message
    });
  }
};

// Update organization profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      companyName,
      industry,
      companySize,
      website,
      description,
      location,
      foundedYear,
      headquarters,
      companyType,
      linkedinUrl,
      twitterUrl,
      logoUrl,
      contactEmail,
      contactPhone,
      timezone,
      businessHours,
      companyValues,
      benefits
    } = req.body;

    const profile = await OrganizationProfile.findOne({
      where: { user_id: userId }
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Organization profile not found'
      });
    }

    const updateData = {};
    if (companyName !== undefined) updateData.company_name = companyName;
    if (industry !== undefined) updateData.industry = industry;
    if (companySize !== undefined) updateData.company_size = companySize;
    if (website !== undefined) updateData.website = website;
    if (description !== undefined) updateData.description = description;
    if (location !== undefined) updateData.location = location;
    if (foundedYear !== undefined) updateData.founded_year = foundedYear;
    if (headquarters !== undefined) updateData.headquarters = headquarters;
    if (companyType !== undefined) updateData.company_type = companyType;
    if (linkedinUrl !== undefined) updateData.linkedin_url = linkedinUrl;
    if (twitterUrl !== undefined) updateData.twitter_url = twitterUrl;
    if (logoUrl !== undefined) updateData.logo_url = logoUrl;
    if (contactEmail !== undefined) updateData.contact_email = contactEmail;
    if (contactPhone !== undefined) updateData.contact_phone = contactPhone;
    if (timezone !== undefined) updateData.timezone = timezone;
    if (businessHours !== undefined) updateData.business_hours = JSON.stringify(businessHours);
    if (companyValues !== undefined) updateData.company_values = JSON.stringify(companyValues);
    if (benefits !== undefined) updateData.benefits = JSON.stringify(benefits);

    await profile.update(updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { profile }
    });

  } catch (error) {
    console.error('Update organization profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// Search organizations
exports.searchOrganizations = async (req, res) => {
  try {
    const {
      query,
      industry,
      location,
      companySize,
      companyType,
      page = 1,
      limit = 10
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};
    const userWhereClause = { status: 'active', user_type: 'organization' };

    // Text search in company name and description
    if (query) {
      whereClause[Op.or] = [
        { company_name: { [Op.like]: `%${query}%` } },
        { description: { [Op.like]: `%${query}%` } },
        { industry: { [Op.like]: `%${query}%` } }
      ];
    }

    // Filter by industry
    if (industry) {
      whereClause.industry = { [Op.like]: `%${industry}%` };
    }

    // Filter by location
    if (location) {
      whereClause.location = { [Op.like]: `%${location}%` };
    }

    // Filter by company size
    if (companySize) {
      whereClause.company_size = companySize;
    }

    // Filter by company type
    if (companyType) {
      whereClause.company_type = companyType;
    }

    const { count, rows } = await OrganizationProfile.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          where: userWhereClause,
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        organizations: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Search organizations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search organizations',
      error: error.message
    });
  }
};

// Get all organizations (for admin/consultant viewing)
exports.getAllOrganizations = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await OrganizationProfile.findAndCountAll({
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'organization' },
          attributes: ['id', 'first_name', 'last_name', 'email', 'profile_picture', 'created_at']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        organizations: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all organizations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch organizations',
      error: error.message
    });
  }
};

// Get organization statistics
exports.getOrganizationStats = async (req, res) => {
  try {
    const totalOrganizations = await OrganizationProfile.count({
      include: [{ model: User, as: 'user', where: { status: 'active' } }]
    });

    const industryStats = await OrganizationProfile.findAll({
      attributes: ['industry'],
      include: [{ model: User, as: 'user', where: { status: 'active' } }],
      raw: true
    });

    const companySizeStats = await OrganizationProfile.findAll({
      attributes: ['company_size'],
      include: [{ model: User, as: 'user', where: { status: 'active' } }],
      raw: true
    });

    // Process industry distribution
    const industryCount = {};
    industryStats.forEach(org => {
      if (org.industry) {
        industryCount[org.industry] = (industryCount[org.industry] || 0) + 1;
      }
    });

    const topIndustries = Object.entries(industryCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([industry, count]) => ({ industry, count }));

    // Process company size distribution
    const sizeCount = {};
    companySizeStats.forEach(org => {
      if (org.company_size) {
        sizeCount[org.company_size] = (sizeCount[org.company_size] || 0) + 1;
      }
    });

    res.json({
      success: true,
      data: {
        totalOrganizations,
        topIndustries,
        companySizeDistribution: sizeCount
      }
    });

  } catch (error) {
    console.error('Get organization stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get organization statistics',
      error: error.message
    });
  }
};

  // Placeholder functions for missing organization profile route handlers
  exports.searchProfiles = async (req, res) => { res.status(501).json({ message: 'Not Implemented: searchProfiles' }); };
  exports.getFeaturedProfiles = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getFeaturedProfiles' }); };
  exports.getByIndustry = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getByIndustry' }); };
  exports.getProfileReviews = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfileReviews' }); };
  exports.getActiveJobs = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getActiveJobs' }); };
  exports.updateStep1BasicInfo = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateStep1BasicInfo' }); };
  exports.updateCompanyInfo = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateCompanyInfo' }); };
  exports.updateContactInfo = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateContactInfo' }); };
  exports.updatePreferences = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updatePreferences' }); };
  exports.updateVisibility = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateVisibility' }); };
  exports.deleteProfile = async (req, res) => { res.status(501).json({ message: 'Not Implemented: deleteProfile' }); };
  exports.uploadLogo = async (req, res) => { res.status(501).json({ message: 'Not Implemented: uploadLogo' }); };
  exports.removeLogo = async (req, res) => { res.status(501).json({ message: 'Not Implemented: removeLogo' }); };
  exports.getProfileAnalytics = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfileAnalytics' }); };
  exports.getEngagementMetrics = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getEngagementMetrics' }); };
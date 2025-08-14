const { ConsultantProfile, User, Portfolio } = require('../models');
const { Op } = require('sequelize');

// Get consultant profile by user ID
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const profile = await ConsultantProfile.findOne({
      where: { user_id: userId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email', 'profile_picture', 'phone']
        }
      ]
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    res.json({
      success: true,
      data: { profile }
    });

  } catch (error) {
    console.error('Get consultant profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant profile',
      error: error.message
    });
  }
};

// Get public consultant profile
exports.getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const profile = await ConsultantProfile.findOne({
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
        message: 'Consultant profile not found'
      });
    }

    // Get portfolio if available
    const portfolio = await Portfolio.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: { 
        profile,
        portfolio
      }
    });

  } catch (error) {
    console.error('Get public consultant profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant profile',
      error: error.message
    });
  }
};

// Get consultant profile by profile ID (for organization viewing)
exports.getProfileById = async (req, res) => {
  try {
    const { profileId } = req.params;

    const profile = await ConsultantProfile.findByPk(profileId, {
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
        message: 'Consultant profile not found'
      });
    }

    // Get portfolio if available
    const portfolio = await Portfolio.findAll({
      where: { user_id: profile.user_id },
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: { 
        profile,
        portfolio
      }
    });

  } catch (error) {
    console.error('Get consultant profile by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant profile',
      error: error.message
    });
  }
};

// Update consultant profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      bio,
      hourlyRate,
      expertiseAreas,
      yearsExperience,
      skills,
      certifications,
      education,
      languages,
      availability,
      location,
      timezone,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      resumeUrl
    } = req.body;

    const profile = await ConsultantProfile.findOne({
      where: { user_id: userId }
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Consultant profile not found'
      });
    }

    const updateData = {};
    if (bio !== undefined) updateData.bio = bio;
    if (hourlyRate !== undefined) updateData.hourly_rate = hourlyRate;
    if (expertiseAreas !== undefined) updateData.expertise_areas = Array.isArray(expertiseAreas) ? expertiseAreas.join(',') : expertiseAreas;
    if (yearsExperience !== undefined) updateData.years_experience = yearsExperience;
    if (skills !== undefined) updateData.skills = Array.isArray(skills) ? skills.join(',') : skills;
    if (certifications !== undefined) updateData.certifications = JSON.stringify(certifications);
    if (education !== undefined) updateData.education = JSON.stringify(education);
    if (languages !== undefined) updateData.languages = Array.isArray(languages) ? languages.join(',') : languages;
    if (availability !== undefined) updateData.availability = availability;
    if (location !== undefined) updateData.location = location;
    if (timezone !== undefined) updateData.timezone = timezone;
    if (linkedinUrl !== undefined) updateData.linkedin_url = linkedinUrl;
    if (githubUrl !== undefined) updateData.github_url = githubUrl;
    if (portfolioUrl !== undefined) updateData.portfolio_url = portfolioUrl;
    if (resumeUrl !== undefined) updateData.resume_url = resumeUrl;

    await profile.update(updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { profile }
    });

  } catch (error) {
    console.error('Update consultant profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

// Search consultants
exports.searchConsultants = async (req, res) => {
  try {
    const {
      query,
      skills,
      expertise,
      location,
      minRate,
      maxRate,
      availability,
      experience,
      page = 1,
      limit = 10
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};
    const userWhereClause = { status: 'active', user_type: 'consultant' };

    // Text search in bio and expertise
    if (query) {
      whereClause[Op.or] = [
        { bio: { [Op.like]: `%${query}%` } },
        { expertise_areas: { [Op.like]: `%${query}%` } },
        { skills: { [Op.like]: `%${query}%` } }
      ];
    }

    // Filter by skills
    if (skills) {
      const skillsArray = skills.split(',');
      whereClause[Op.or] = [
        ...(whereClause[Op.or] || []),
        ...skillsArray.map(skill => ({ skills: { [Op.like]: `%${skill.trim()}%` } }))
      ];
    }

    // Filter by expertise areas
    if (expertise) {
      whereClause.expertise_areas = { [Op.like]: `%${expertise}%` };
    }

    // Filter by location
    if (location) {
      whereClause.location = { [Op.like]: `%${location}%` };
    }

    // Filter by hourly rate
    if (minRate) {
      whereClause.hourly_rate = { [Op.gte]: parseFloat(minRate) };
    }
    if (maxRate) {
      whereClause.hourly_rate = {
        ...whereClause.hourly_rate,
        [Op.lte]: parseFloat(maxRate)
      };
    }

    // Filter by availability
    if (availability) {
      whereClause.availability = availability;
    }

    // Filter by experience
    if (experience) {
      whereClause.years_experience = { [Op.gte]: parseInt(experience) };
    }

    const { count, rows } = await ConsultantProfile.findAndCountAll({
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
        consultants: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Search consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search consultants',
      error: error.message
    });
  }
};

// Get all consultants (for admin/organization viewing)
exports.getAllConsultants = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await ConsultantProfile.findAndCountAll({
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' },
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
        consultants: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get all consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultants',
      error: error.message
    });
  }
};

// Get consultant statistics
exports.getConsultantStats = async (req, res) => {
  try {
    const totalConsultants = await ConsultantProfile.count({
      include: [{ model: User, as: 'user', where: { status: 'active' } }]

    });

    const availableConsultants = await ConsultantProfile.count({
      where: { availability: 'available' },
      include: [{ model: User, as: 'user', where: { status: 'active' } }]
    });

    const avgHourlyRate = await ConsultantProfile.findOne({
      attributes: [
        [ConsultantProfile.sequelize.fn('AVG', ConsultantProfile.sequelize.col('hourly_rate')), 'avgRate']
      ],
      include: [{ model: User, as: 'user', where: { status: 'active' } }],

      raw: true
    });

    const expertiseStats = await ConsultantProfile.findAll({
      attributes: ['expertise_areas'],
      include: [{ model: User, as: 'user', where: { status: 'active' } }],
      raw: true
    });

    // Process expertise areas to get top skills
    const expertiseCount = {};
    expertiseStats.forEach(consultant => {
      if (consultant.expertise_areas) {
        const areas = consultant.expertise_areas.split(',');
        areas.forEach(area => {
          const trimmedArea = area.trim();
          expertiseCount[trimmedArea] = (expertiseCount[trimmedArea] || 0) + 1;
        });
      }
    });

    const topExpertise = Object.entries(expertiseCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([area, count]) => ({ area, count }));

    res.json({
      success: true,
      data: {
        totalConsultants,
        availableConsultants,
        busyConsultants: totalConsultants - availableConsultants,
        averageHourlyRate: parseFloat(avgHourlyRate?.avgRate || 0).toFixed(2),
        topExpertise
      }
    });

  } catch (error) {
    console.error('Get consultant stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get consultant statistics',
      error: error.message
    });
  }
};
// Placeholder functions for missing consultant profile route handlers
exports.searchProfiles = async (req, res) => { res.status(501).json({ message: 'Not Implemented: searchProfiles' }); };
exports.getFeaturedProfiles = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getFeaturedProfiles' }); };
exports.getBySkills = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getBySkills' }); };
exports.getProfileReviews = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfileReviews' }); };
exports.getProfilePortfolio = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfilePortfolio' }); };
exports.updateStep1PersonalDetails = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateStep1PersonalDetails' }); };
exports.updateAvailability = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateAvailability' }); };
exports.updateRates = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateRates' }); };
exports.updateSkills = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateSkills' }); };
exports.updateBio = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateBio' }); };
exports.updateVisibility = async (req, res) => { res.status(501).json({ message: 'Not Implemented: updateVisibility' }); };
exports.deleteProfile = async (req, res) => { res.status(501).json({ message: 'Not Implemented: deleteProfile' }); };
exports.uploadAvatar = async (req, res) => { res.status(501).json({ message: 'Not Implemented: uploadAvatar' }); };
exports.removeAvatar = async (req, res) => { res.status(501).json({ message: 'Not Implemented: removeAvatar' }); };
exports.getProfileAnalytics = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfileAnalytics' }); };
exports.getProfileViews = async (req, res) => { res.status(501).json({ message: 'Not Implemented: getProfileViews' }); };
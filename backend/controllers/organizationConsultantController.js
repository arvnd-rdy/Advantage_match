const { User, ConsultantProfile, OrganizationProfile, ConsultingRequest } = require('../models');
const { Op } = require('sequelize');

// Get consultants for organization dashboard
exports.getConsultants = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      expertise,
      location,
      minRate,
      maxRate,
      availability,
      experience,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = {};
    const userWhereClause = { 
      status: 'active', 
      user_type: 'consultant',
      onboarding_completed: true 
    };

    // Search by name or bio
    if (search) {
      whereClause[Op.or] = [
        { bio: { [Op.like]: `%${search}%` } },
        { skills: { [Op.like]: `%${search}%` } },
        { expertise_areas: { [Op.like]: `%${search}%` } }
      ];
      
      userWhereClause[Op.or] = [
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } }
      ];
    }

    // Filter by expertise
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
          attributes: ['id', 'first_name', 'last_name', 'created_at']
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
    console.error('Get consultants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultants',
      error: error.message
    });
  }
};

// Get consultant details for organization
exports.getConsultantDetails = async (req, res) => {
  try {
    const { consultantId } = req.params;

    const consultant = await ConsultantProfile.findOne({
      where: { user_id: consultantId },
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' },
          attributes: ['id', 'first_name', 'last_name', 'created_at']
        }
      ]
    });

    if (!consultant) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found'
      });
    }

    res.json({
      success: true,
      data: { consultant }
    });

  } catch (error) {
    console.error('Get consultant details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant details',
      error: error.message
    });
  }
};

// Get available expertise areas
exports.getExpertiseAreas = async (req, res) => {
  try {
    const consultants = await ConsultantProfile.findAll({
      attributes: ['expertise_areas'],
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' },
          attributes: []
        }
      ],
      where: {
        expertise_areas: { [Op.ne]: null }
      }
    });

    const expertiseSet = new Set();
    consultants.forEach(consultant => {
      if (consultant.expertise_areas) {
        const areas = consultant.expertise_areas.split(',');
        areas.forEach(area => {
          expertiseSet.add(area.trim());
        });
      }
    });

    const expertiseAreas = Array.from(expertiseSet).sort();

    res.json({
      success: true,
      data: { expertiseAreas }
    });

  } catch (error) {
    console.error('Get expertise areas error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expertise areas',
      error: error.message
    });
  }
};

// Get consultant locations
exports.getLocations = async (req, res) => {
  try {
    const consultants = await ConsultantProfile.findAll({
      attributes: ['location'],
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant' },
          attributes: []
        }
      ],
      where: {
        location: { [Op.ne]: null }
      }
    });

    const locationSet = new Set();
    consultants.forEach(consultant => {
      if (consultant.location) {
        locationSet.add(consultant.location.trim());
      }
    });

    const locations = Array.from(locationSet).sort();

    res.json({
      success: true,
      data: { locations }
    });

  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch locations',
      error: error.message
    });
  }
};

// Get consultant statistics for organization
exports.getConsultantStats = async (req, res) => {
  try {
    const totalConsultants = await ConsultantProfile.count({
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant', onboarding_completed: true }
        }
      ]
    });

    const availableConsultants = await ConsultantProfile.count({
      where: { availability: 'available' },
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant', onboarding_completed: true }
        }
      ]
    });

    const avgRateResult = await ConsultantProfile.findOne({
      attributes: [
        [ConsultantProfile.sequelize.fn('AVG', ConsultantProfile.sequelize.col('hourly_rate')), 'avgRate']
      ],
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant', onboarding_completed: true },
          attributes: []
        }
      ],
      raw: true
    });

    const rateRanges = await ConsultantProfile.findAll({
      attributes: ['hourly_rate'],
      include: [
        {
          model: User,
          as: 'user',
          where: { status: 'active', user_type: 'consultant', onboarding_completed: true },
          attributes: []
        }
      ],
      where: {
        hourly_rate: { [Op.ne]: null }
      },
      raw: true
    });

    // Calculate rate distribution
    const rateDistribution = {
      '0-50': 0,
      '51-100': 0,
      '101-150': 0,
      '151+': 0
    };

    rateRanges.forEach(consultant => {
      const rate = consultant.hourly_rate;
      if (rate <= 50) rateDistribution['0-50']++;
      else if (rate <= 100) rateDistribution['51-100']++;
      else if (rate <= 150) rateDistribution['101-150']++;
      else rateDistribution['151+']++;
    });

    res.json({
      success: true,
      data: {
        totalConsultants,
        availableConsultants,
        busyConsultants: totalConsultants - availableConsultants,
        averageHourlyRate: parseFloat(avgRateResult?.avgRate || 0).toFixed(2),
        rateDistribution
      }
    });

  } catch (error) {
    console.error('Get consultant stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant statistics',
      error: error.message
    });
  }
};

// Save consultant to favorites
exports.addToFavorites = async (req, res) => {
  try {
    const organizationId = req.user.id;
    const { consultantId } = req.params;

    console.log('🎯 addToFavorites called with:', { organizationId, consultantId });

    if (!consultantId) {
      return res.status(400).json({
        success: false,
        message: 'Consultant ID is required'
      });
    }

    // Verify consultant exists
    let consultant = await User.findOne({
      where: { 
        id: consultantId, 
        user_type: 'consultant',
        status: 'active' 
      }
    });

    // If not found with status active, try without status filter
    if (!consultant) {
      consultant = await User.findOne({
        where: { 
          id: consultantId,
          user_type: 'consultant'
        }
      });
    }

    // If still not found, try just by ID to see if user exists at all
    if (!consultant) {
      const anyUser = await User.findByPk(consultantId);
      console.log('User found by ID:', anyUser ? anyUser.toJSON() : 'Not found');
      
      return res.status(404).json({
        success: false,
        message: 'Consultant not found or not a consultant user'
      });
    }

    console.log('Consultant found:', consultant.toJSON());

    // Import Favorite model
    const { Favorite } = require('../models');

    // Check if already in favorites
    const existingFavorite = await Favorite.findOne({
      where: {
        user_id: organizationId,
        entity_type: 'consultant',
        entity_id: parseInt(consultantId) // Convert to integer
      }
    });

    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Consultant already in favorites'
      });
    }

    // Add to favorites
    const favorite = await Favorite.create({
      user_id: organizationId,
      entity_type: 'consultant',
      entity_id: parseInt(consultantId) // Convert to integer
    });

    console.log('Favorite created:', favorite.toJSON());

    res.json({
      success: true,
      message: 'Consultant added to favorites successfully',
      data: { favorite }
    });

  } catch (error) {
    console.error('Add to favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add consultant to favorites',
      error: error.message
    });
  }
};

// Get consultant availability summary
exports.getConsultantAvailability = async (req, res) => {
  try {
    const { consultantId } = req.params;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const consultant = await User.findOne({
      where: { id: consultantId, user_type: 'consultant', status: 'active' },
    });

    if (!consultant) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found'
      });
    }

    const profile = await ConsultantProfile.findOne({
      where: { user_id: consultantId }
    });

    // Return basic availability info
    // In a real implementation, this would check actual calendar data
    res.json({
      success: true,
      data: {
        consultantId,
        consultantName: `${consultant.first_name} ${consultant.last_name}`,
        generalAvailability: profile?.availability || 'unknown',
        timezone: profile?.timezone || 'UTC',
        hourlyRate: profile?.hourly_rate,
        dateRange: { startDate, endDate }
      }
    });

  } catch (error) {
    console.error('Get consultant availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch consultant availability',
      error: error.message
    });
  }
};

// Placeholder functions for missing route handlers
exports.getMyConsultants = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getMyConsultants' });
};
exports.searchConsultants = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: searchConsultants' });
};
exports.getRecommendedConsultants = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getRecommendedConsultants' });
};
exports.inviteConsultant = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: inviteConsultant' });
};
exports.hireConsultant = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: hireConsultant' });
};
exports.removeConsultant = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: removeConsultant' });
};
exports.getConsultantRelationships = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getConsultantRelationships' });
};
exports.updateRelationship = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateRelationship' });
};
exports.getWorkHistory = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getWorkHistory' });
};
exports.getFavoriteConsultants = async (req, res) => {
  try {
    console.log('🎯 getFavoriteConsultants called');
    const organizationId = req.user.id;
    console.log('Organization ID:', organizationId);
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Import Favorite model
    const { Favorite } = require('../models');

    console.log('Querying favorites with:', {
      user_id: organizationId,
      entity_type: 'consultant',
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const { count, rows } = await Favorite.findAndCountAll({
      where: {
        user_id: organizationId,
        entity_type: 'consultant'
      },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    console.log('Favorites found:', count, 'rows:', rows.length);

    // If no favorites found, return empty list
    if (count === 0) {
      return res.json({
        success: true,
        data: {
          consultants: [],
          pagination: {
            current_page: parseInt(page),
            per_page: parseInt(limit),
            total: 0,
            total_pages: 0
          }
        }
      });
    }

    // Get consultant details using separate queries to avoid association issues
    const consultants = await Promise.all(rows.map(async (favorite) => {
      try {
        console.log('Processing favorite:', favorite.entity_id);
        
        // Get user data
        const user = await User.findByPk(favorite.entity_id, {
          attributes: ['id', 'first_name', 'last_name', 'email']
        });

        if (!user) {
          console.log('User not found for ID:', favorite.entity_id);
          return null;
        }

        // Get consultant profile data separately
        const profile = await ConsultantProfile.findOne({
          where: { user_id: favorite.entity_id },
          attributes: ['id', 'bio', 'expertise_areas', 'hourly_rate', 'years_experience', 'location', 'availability', 'skills', 'professional_title', 'rating', 'total_reviews', 'verification_status', 'city', 'province', 'availability_status', 'languages', 'certifications', 'education', 'work_experience', 'avatar']
        });

        console.log('User found:', user.toJSON());
        console.log('Profile found:', profile ? profile.toJSON() : 'No profile');

        // Transform the data to match the expected format
        const transformedConsultant = {
          id: user.id,
          user: {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email
          },
          profile: profile ? {
            ...profile.toJSON(),
            id: profile.id
          } : {},
          // Also include the profile data directly on the consultant for compatibility
          ...(profile ? profile.toJSON() : {})
        };

        return {
          favoriteId: favorite.id,
          favoriteNotes: favorite.notes,
          favoritedAt: favorite.created_at,
          consultant: transformedConsultant
        };
      } catch (error) {
        console.error('Error processing favorite consultant:', favorite.entity_id, error);
        return null;
      }
    }));

    // Filter out any null consultants (in case they were deleted)
    const validConsultants = consultants.filter(item => item && item.consultant);

    console.log('Valid consultants found:', validConsultants.length);

    res.json({
      success: true,
      data: {
        consultants: validConsultants,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get favorite consultants error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite consultants',
      error: error.message
    });
  }
};

exports.removeFromFavorites = async (req, res) => {
  try {
    const organizationId = req.user.id;
    const { consultantId } = req.params;
    
    // Import Favorite model
    const { Favorite } = require('../models');

    const favorite = await Favorite.findOne({
      where: {
        user_id: organizationId,
        entity_type: 'consultant',
        entity_id: parseInt(consultantId) // Convert to integer
      }
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Consultant not found in favorites'
      });
    }

    await favorite.destroy();
    
    res.json({
      success: true,
      message: 'Consultant removed from favorites successfully'
    });
  } catch (error) {
    console.error('Remove from favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove consultant from favorites',
      error: error.message
    });
  }
};
exports.getTeams = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getTeams' });
};
exports.createTeam = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: createTeam' });
};
exports.updateTeam = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateTeam' });
};
exports.deleteTeam = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: deleteTeam' });
};
exports.addTeamMember = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: addTeamMember' });
};
exports.removeTeamMember = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: removeTeamMember' });
};
exports.getConsultantPerformance = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getConsultantPerformance' });
};
exports.createPerformanceReview = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: createPerformanceReview' });
};
exports.getMyOrganizations = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getMyOrganizations' });
};
exports.getOrganizationInvites = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getOrganizationInvites' });
};
exports.acceptInvite = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: acceptInvite' });
};
exports.declineInvite = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: declineInvite' });
};
exports.getConnectionStatus = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getConnectionStatus' });
};
exports.requestConnection = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: requestConnection' });
};
exports.acceptConnection = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: acceptConnection' });
};
exports.removeConnection = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: removeConnection' });
};
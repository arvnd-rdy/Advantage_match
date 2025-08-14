const { Favorite, User, ConsultantProfile, OrganizationProfile, ConsultingRequest } = require('../models');
const { Op } = require('sequelize');

// Add to favorites
exports.addToFavorites = async (req, res) => {
  try {
    const {
      entityType,
      entityId,
      notes
    } = req.body;

    const userId = req.user.id;

    if (!entityType || !entityId) {
      return res.status(400).json({
        success: false,
        message: 'Entity type and entity ID are required'
      });
    }

    // Validate entity type
    const validEntityTypes = ['consultant', 'organization', 'consulting_request'];
    if (!validEntityTypes.includes(entityType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entity type'
      });
    }

    // Verify entity exists
    let entity = null;
    switch (entityType) {
      case 'consultant':
        entity = await User.findOne({
          where: { id: entityId, user_type: 'consultant', status: 'active' }
        });
        break;
      case 'organization':
        entity = await User.findOne({
          where: { id: entityId, user_type: 'organization', status: 'active' }
        });
        break;
      case 'consulting_request':
        entity = await ConsultingRequest.findOne({
          where: { id: entityId, status: 'open' }
        });
        break;
    }

    if (!entity) {
      return res.status(404).json({
        success: false,
        message: `${entityType} not found`
      });
    }

    // Check if already in favorites
    const existingFavorite = await Favorite.findOne({
      where: {
        user_id: userId,
        entity_type: entityType,
        entity_id: entityId
      }
    });

    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Already added to favorites'
      });
    }

    const favorite = await Favorite.create({
      user_id: userId,
      entity_type: entityType,
      entity_id: entityId,
      notes
    });

    res.status(201).json({
      success: true,
      message: 'Added to favorites successfully',
      data: { favorite }
    });

  } catch (error) {
    console.error('Add to favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to favorites',
      error: error.message
    });
  }
};

// Remove from favorites
exports.removeFromFavorites = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findByPk(id);
    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    // Check if user owns this favorite
    if (favorite.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to remove this favorite'
      });
    }

    await favorite.destroy();

    res.json({
      success: true,
      message: 'Removed from favorites successfully'
    });

  } catch (error) {
    console.error('Remove from favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from favorites',
      error: error.message
    });
  }
};

// Remove by entity
exports.removeByEntity = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOne({
      where: {
        user_id: userId,
        entity_type: entityType,
        entity_id: entityId
      }
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    await favorite.destroy();

    res.json({
      success: true,
      message: 'Removed from favorites successfully'
    });

  } catch (error) {
    console.error('Remove by entity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from favorites',
      error: error.message
    });
  }
};

// Get user's favorites
exports.getUserFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      entityType, 
      page = 1, 
      limit = 20, 
      sortBy = 'created_at', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { user_id: userId };

    if (entityType) {
      whereClause.entity_type = entityType;
    }

    const { count, rows } = await Favorite.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    // Enrich favorites with entity details
    const enrichedFavorites = await Promise.all(rows.map(async (favorite) => {
      let entityDetails = null;
      
      try {
        switch (favorite.entity_type) {
          case 'consultant':
            const consultant = await User.findByPk(favorite.entity_id, {
              attributes: ['id', 'first_name', 'last_name', 'profile_image'],
              include: [
                {
                  model: ConsultantProfile,
                  as: 'consultantProfile',
                  attributes: ['bio', 'expertise_areas', 'hourly_rate', 'years_experience', 'location']
                }
              ]
            });
            entityDetails = consultant;
            break;
            
          case 'organization':
            const organization = await User.findByPk(favorite.entity_id, {
              attributes: ['id', 'first_name', 'last_name', 'profile_image'],
              include: [
                {
                  model: OrganizationProfile,
                  as: 'organizationProfile',
                  attributes: ['company_name', 'industry', 'company_size', 'location']
                }
              ]
            });
            entityDetails = organization;
            break;
            
          case 'consulting_request':
            const request = await ConsultingRequest.findByPk(favorite.entity_id, {
              attributes: ['id', 'title', 'description', 'budget_min', 'budget_max', 'expertise_area', 'status'],
              include: [
                {
                  model: User,
                  as: 'organization',
                  attributes: ['id', 'first_name', 'last_name']
                }
              ]
            });
            entityDetails = request;
            break;
        }
      } catch (error) {
        console.error(`Error fetching ${favorite.entity_type} details:`, error);
      }

      return {
        ...favorite.toJSON(),
        entityDetails
      };
    }));

    res.json({
      success: true,
      data: {
        favorites: enrichedFavorites,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorites',
      error: error.message
    });
  }
};

// Get favorite consultants
exports.getFavoriteConsultants = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Favorite.findAndCountAll({
      where: {
        user_id: userId,
        entity_type: 'consultant'
      },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    // Get consultant details
    const consultants = await Promise.all(rows.map(async (favorite) => {
      const consultant = await User.findByPk(favorite.entity_id, {
        attributes: ['id', 'first_name', 'last_name', 'profile_image'],
        include: [
          {
            model: ConsultantProfile,
            as: 'consultantProfile',
            attributes: ['bio', 'expertise_areas', 'hourly_rate', 'years_experience', 'location', 'availability']
          }
        ]
      });

      return {
        favoriteId: favorite.id,
        favoriteNotes: favorite.notes,
        favoritedAt: favorite.created_at,
        consultant
      };
    }));

    // Filter out any null consultants (in case they were deleted)
    const validConsultants = consultants.filter(item => item.consultant);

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
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite consultants',
      error: error.message
    });
  }
};

// Get favorite organizations
exports.getFavoriteOrganizations = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Favorite.findAndCountAll({
      where: {
        user_id: userId,
        entity_type: 'organization'
      },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    // Get organization details
    const organizations = await Promise.all(rows.map(async (favorite) => {
      const organization = await User.findByPk(favorite.entity_id, {
        attributes: ['id', 'first_name', 'last_name', 'profile_image'],
        include: [
          {
            model: OrganizationProfile,
            as: 'organizationProfile',
            attributes: ['company_name', 'industry', 'company_size', 'location', 'description']
          }
        ]
      });

      return {
        favoriteId: favorite.id,
        favoriteNotes: favorite.notes,
        favoritedAt: favorite.created_at,
        organization
      };
    }));

    // Filter out any null organizations
    const validOrganizations = organizations.filter(item => item.organization);

    res.json({
      success: true,
      data: {
        organizations: validOrganizations,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get favorite organizations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite organizations',
      error: error.message
    });
  }
};

// Get favorite consulting requests
exports.getFavoriteRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Favorite.findAndCountAll({
      where: {
        user_id: userId,
        entity_type: 'consulting_request'
      },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    // Get request details
    const requests = await Promise.all(rows.map(async (favorite) => {
      const request = await ConsultingRequest.findByPk(favorite.entity_id, {
        attributes: ['id', 'title', 'description', 'budget_min', 'budget_max', 'expertise_area', 'status', 'created_at'],
        include: [
          {
            model: User,
            as: 'organization',
            attributes: ['id', 'first_name', 'last_name', 'profile_image']
          }
        ]
      });

      return {
        favoriteId: favorite.id,
        favoriteNotes: favorite.notes,
        favoritedAt: favorite.created_at,
        request
      };
    }));

    // Filter out any null requests
    const validRequests = requests.filter(item => item.request);

    res.json({
      success: true,
      data: {
        requests: validRequests,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get favorite requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite requests',
      error: error.message
    });
  }
};

// Check if entity is favorited
exports.isFavorited = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const userId = req.user.id;

    const favorite = await Favorite.findOne({
      where: {
        user_id: userId,
        entity_type: entityType,
        entity_id: entityId
      }
    });

    res.json({
      success: true,
      data: {
        isFavorited: !!favorite,
        favoriteId: favorite ? favorite.id : null
      }
    });

  } catch (error) {
    console.error('Check if favorited error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check favorite status',
      error: error.message
    });
  }
};

// Update favorite notes
exports.updateFavoriteNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const userId = req.user.id;

    const favorite = await Favorite.findByPk(id);
    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    // Check if user owns this favorite
    if (favorite.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this favorite'
      });
    }

    await favorite.update({ notes });

    res.json({
      success: true,
      message: 'Favorite notes updated successfully',
      data: { favorite }
    });

  } catch (error) {
    console.error('Update favorite notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update favorite notes',
      error: error.message
    });
  }
};

// Get favorite statistics
exports.getFavoriteStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalFavorites = await Favorite.count({
      where: { user_id: userId }
    });

    const consultantFavorites = await Favorite.count({
      where: { user_id: userId, entity_type: 'consultant' }
    });

    const organizationFavorites = await Favorite.count({
      where: { user_id: userId, entity_type: 'organization' }
    });

    const requestFavorites = await Favorite.count({
      where: { user_id: userId, entity_type: 'consulting_request' }
    });

    const recentFavorites = await Favorite.findAll({
      where: { user_id: userId },
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'entity_type', 'entity_id', 'created_at']
    });

    res.json({
      success: true,
      data: {
        totalFavorites,
        consultantFavorites,
        organizationFavorites,
        requestFavorites,
        recentFavorites
      }
    });

  } catch (error) {
    console.error('Get favorite stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite statistics',
      error: error.message
    });
  }
};

// Clear all favorites
exports.clearAllFavorites = async (req, res) => {
  try {
    const userId = req.user.id;
    const { entityType } = req.query;

    const whereClause = { user_id: userId };
    
    if (entityType) {
      whereClause.entity_type = entityType;
    }

    const deletedCount = await Favorite.destroy({ where: whereClause });

    res.json({
      success: true,
      message: `Cleared ${deletedCount} favorites`,
      data: { deletedCount }
    });

  } catch (error) {
    console.error('Clear all favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear favorites',
      error: error.message
    });
  }
};
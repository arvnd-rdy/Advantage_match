const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// General favorites routes
router.post('/', favoriteController.addToFavorites);
router.get('/', favoriteController.getUserFavorites);
router.delete('/:id', favoriteController.removeFromFavorites);
router.delete('/:entityType/:entityId', favoriteController.removeByEntity);

// Check if favorited
router.get('/check/:entityType/:entityId', favoriteController.isFavorited);

// Get favorite IDs for quick lookup
router.get('/ids', async (req, res) => {
  try {
    const userId = req.user.id;
    const { entityType } = req.query;
    
    const Favorite = require('../models').Favorite;
    const whereClause = { user_id: userId };
    
    if (entityType) {
      whereClause.entity_type = entityType;
    }
    
    const favorites = await Favorite.findAll({
      where: whereClause,
      attributes: ['entity_id']
    });
    
    const ids = favorites.map(f => f.entity_id);
    
    res.json({
      success: true,
      data: { ids }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch favorite IDs',
      error: error.message
    });
  }
});

// Update favorite notes
router.put('/:id/notes', favoriteController.updateFavoriteNotes);

// Get favorites by type
router.get('/consultants', favoriteController.getFavoriteConsultants);
router.get('/organizations', favoriteController.getFavoriteOrganizations);
router.get('/requests', favoriteController.getFavoriteRequests);

// Statistics
router.get('/stats', favoriteController.getFavoriteStats);

// Clear favorites
router.delete('/clear/all', favoriteController.clearAllFavorites);

module.exports = router;

const { SearchHistory, User } = require('../models');
const { Op } = require('sequelize');

// Create search history entry
exports.createSearchEntry = async (req, res) => {
  try {
    const {
      searchQuery,
      searchType,
      searchCategory,
      filters,
      resultsCount,
      resultClicked,
      clickedEntityId,
      clickedEntityType
    } = req.body;

    const userId = req.user.id;

    if (!searchQuery || !searchType) {
      return res.status(400).json({
        success: false,
        message: 'Search query and search type are required'
      });
    }

    // Check if identical search exists recently (last 5 minutes)
    const recentSearch = await SearchHistory.findOne({
      where: {
        user_id: userId,
        search_query: searchQuery,
        search_type: searchType,
        created_at: {
          [Op.gte]: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
        }
      }
    });

    let searchEntry;

    if (recentSearch) {
      // Update existing recent search
      await recentSearch.update({
        search_count: (recentSearch.search_count || 1) + 1,
        last_searched_at: new Date(),
        results_count: resultsCount || recentSearch.results_count,
        result_clicked: resultClicked || recentSearch.result_clicked,
        clicked_entity_id: clickedEntityId || recentSearch.clicked_entity_id,
        clicked_entity_type: clickedEntityType || recentSearch.clicked_entity_type
      });
      searchEntry = recentSearch;
    } else {
      // Create new search entry
      searchEntry = await SearchHistory.create({
        user_id: userId,
        search_query: searchQuery.trim(),
        search_type: searchType,
        search_category: searchCategory || 'general',
        filters: filters ? JSON.stringify(filters) : null,
        results_count: resultsCount || 0,
        search_count: 1,
        result_clicked: resultClicked || false,
        clicked_entity_id: clickedEntityId,
        clicked_entity_type: clickedEntityType,
        last_searched_at: new Date()
      });
    }

    res.status(201).json({
      success: true,
      message: 'Search history recorded successfully',
      data: { searchEntry }
    });

  } catch (error) {
    console.error('Create search entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record search history',
      error: error.message
    });
  }
};

// Get user's search history
exports.getUserSearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      searchType, 
      searchCategory,
      startDate,
      endDate,
      page = 1, 
      limit = 20, 
      sortBy = 'last_searched_at', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { user_id: userId };

    // Apply filters
    if (searchType) {
      whereClause.search_type = searchType;
    }

    if (searchCategory) {
      whereClause.search_category = searchCategory;
    }

    if (startDate && endDate) {
      whereClause.created_at = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.created_at = { [Op.gte]: new Date(startDate) };
    } else if (endDate) {
      whereClause.created_at = { [Op.lte]: new Date(endDate) };
    }

    const { count, rows } = await SearchHistory.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        searches: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user search history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch search history',
      error: error.message
    });
  }
};

// Get popular searches
exports.getPopularSearches = async (req, res) => {
  try {
    const { 
      searchType, 
      timeframe = '30d',
      limit = 10 
    } = req.query;

    // Calculate date range based on timeframe
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    const whereClause = {
      created_at: {
        [Op.between]: [startDate, endDate]
      }
    };

    if (searchType) {
      whereClause.search_type = searchType;
    }

    const popularSearches = await SearchHistory.findAll({
      attributes: [
        'search_query',
        'search_type',
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'total_searches'],
        [SearchHistory.sequelize.fn('SUM', SearchHistory.sequelize.col('search_count')), 'total_count'],
        [SearchHistory.sequelize.fn('AVG', SearchHistory.sequelize.col('results_count')), 'avg_results']
      ],
      where: whereClause,
      group: ['search_query', 'search_type'],
      order: [[SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    res.json({
      success: true,
      data: { 
        popularSearches,
        timeframe,
        period: { startDate, endDate }
      }
    });

  } catch (error) {
    console.error('Get popular searches error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular searches',
      error: error.message
    });
  }
};

// Get search suggestions
exports.getSearchSuggestions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { query, searchType, limit = 5 } = req.query;

    if (!query || query.length < 2) {
      return res.json({
        success: true,
        data: { suggestions: [] }
      });
    }

    const whereClause = {
      user_id: userId,
      search_query: {
        [Op.like]: `%${query}%`
      }
    };

    if (searchType) {
      whereClause.search_type = searchType;
    }

    // Get user's previous searches that match
    const userSuggestions = await SearchHistory.findAll({
      attributes: [
        'search_query',
        'search_type',
        [SearchHistory.sequelize.fn('MAX', SearchHistory.sequelize.col('last_searched_at')), 'last_used']
      ],
      where: whereClause,
      group: ['search_query', 'search_type'],
      order: [[SearchHistory.sequelize.fn('MAX', SearchHistory.sequelize.col('last_searched_at')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    // Get popular searches from all users that match
    const popularSuggestions = await SearchHistory.findAll({
      attributes: [
        'search_query',
        'search_type',
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'popularity']
      ],
      where: {
        search_query: {
          [Op.like]: `%${query}%`
        },
        ...(searchType && { search_type: searchType })
      },
      group: ['search_query', 'search_type'],
      order: [[SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    // Combine and deduplicate suggestions
    const allSuggestions = [...userSuggestions, ...popularSuggestions];
    const uniqueSuggestions = allSuggestions.reduce((acc, current) => {
      const existingIndex = acc.findIndex(item => 
        item.search_query === current.search_query && 
        item.search_type === current.search_type
      );
      
      if (existingIndex === -1) {
        acc.push({
          query: current.search_query,
          type: current.search_type,
          isPersonal: !!current.last_used,
          popularity: current.popularity || 0
        });
      }
      
      return acc;
    }, []);

    // Sort by personal first, then by popularity
    uniqueSuggestions.sort((a, b) => {
      if (a.isPersonal && !b.isPersonal) return -1;
      if (!a.isPersonal && b.isPersonal) return 1;
      return b.popularity - a.popularity;
    });

    res.json({
      success: true,
      data: { 
        suggestions: uniqueSuggestions.slice(0, parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Get search suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch search suggestions',
      error: error.message
    });
  }
};

// Delete search history entry
exports.deleteSearchEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const searchEntry = await SearchHistory.findByPk(id);
    if (!searchEntry) {
      return res.status(404).json({
        success: false,
        message: 'Search entry not found'
      });
    }

    // Check if user owns this search entry
    if (searchEntry.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this search entry'
      });
    }

    await searchEntry.destroy();

    res.json({
      success: true,
      message: 'Search entry deleted successfully'
    });

  } catch (error) {
    console.error('Delete search entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete search entry',
      error: error.message
    });
  }
};

// Clear search history
exports.clearSearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { searchType, olderThan } = req.body;

    const whereClause = { user_id: userId };
    
    if (searchType) {
      whereClause.search_type = searchType;
    }

    if (olderThan) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - parseInt(olderThan));
      whereClause.created_at = { [Op.lt]: cutoffDate };
    }

    const deletedCount = await SearchHistory.destroy({ where: whereClause });

    res.json({
      success: true,
      message: `Cleared ${deletedCount} search entries`,
      data: { deletedCount }
    });

  } catch (error) {
    console.error('Clear search history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear search history',
      error: error.message
    });
  }
};

// Update search result click
exports.updateSearchClick = async (req, res) => {
  try {
    const { id } = req.params;
    const { clickedEntityId, clickedEntityType } = req.body;
    const userId = req.user.id;

    const searchEntry = await SearchHistory.findByPk(id);
    if (!searchEntry) {
      return res.status(404).json({
        success: false,
        message: 'Search entry not found'
      });
    }

    // Check if user owns this search entry
    if (searchEntry.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this search entry'
      });
    }

    await searchEntry.update({
      result_clicked: true,
      clicked_entity_id: clickedEntityId,
      clicked_entity_type: clickedEntityType,
      click_count: (searchEntry.click_count || 0) + 1,
      last_clicked_at: new Date()
    });

    res.json({
      success: true,
      message: 'Search click recorded successfully'
    });

  } catch (error) {
    console.error('Update search click error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record search click',
      error: error.message
    });
  }
};

// Get search analytics
exports.getSearchAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeframe = '30d' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    const whereClause = {
      user_id: userId,
      created_at: {
        [Op.between]: [startDate, endDate]
      }
    };

    const totalSearches = await SearchHistory.count({ where: whereClause });

    const searchTypeStats = await SearchHistory.findAll({
      attributes: [
        'search_type',
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['search_type'],
      raw: true
    });

    const searchCategoryStats = await SearchHistory.findAll({
      attributes: [
        'search_category',
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: ['search_category'],
      raw: true
    });

    const clickThroughRate = await SearchHistory.findOne({
      attributes: [
        [SearchHistory.sequelize.fn('AVG', SearchHistory.sequelize.literal('CASE WHEN result_clicked = 1 THEN 1 ELSE 0 END')), 'ctr']
      ],
      where: whereClause,
      raw: true
    });

    const topSearches = await SearchHistory.findAll({
      attributes: [
        'search_query',
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'frequency']
      ],
      where: whereClause,
      group: ['search_query'],
      order: [[SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'DESC']],
      limit: 10,
      raw: true
    });

    const dailySearches = await SearchHistory.findAll({
      attributes: [
        [SearchHistory.sequelize.fn('DATE', SearchHistory.sequelize.col('created_at')), 'date'],
        [SearchHistory.sequelize.fn('COUNT', SearchHistory.sequelize.col('id')), 'count']
      ],
      where: whereClause,
      group: [SearchHistory.sequelize.fn('DATE', SearchHistory.sequelize.col('created_at'))],
      order: [[SearchHistory.sequelize.fn('DATE', SearchHistory.sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    res.json({
      success: true,
      data: {
        timeframe,
        period: { startDate, endDate },
        totalSearches,
        searchTypeStats,
        searchCategoryStats,
        clickThroughRate: parseFloat(clickThroughRate?.ctr || 0).toFixed(3),
        topSearches,
        dailySearches
      }
    });

  } catch (error) {
    console.error('Get search analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch search analytics',
      error: error.message
    });
  }
};

// Export search history
exports.exportSearchHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { format = 'json', startDate, endDate } = req.query;

    const whereClause = { user_id: userId };

    if (startDate && endDate) {
      whereClause.created_at = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const searches = await SearchHistory.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    });

    if (format === 'csv') {
      // Convert to CSV format
      const csvHeaders = 'Search Query,Search Type,Category,Results Count,Clicked,Created At\n';
      const csvData = searches.map(search => 
        `"${search.search_query}","${search.search_type}","${search.search_category}",${search.results_count},"${search.result_clicked}","${search.created_at}"`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="search_history.csv"');
      res.send(csvHeaders + csvData);
    } else {
      // Return as JSON
      res.json({
        success: true,
        data: { searches }
      });
    }

  } catch (error) {
    console.error('Export search history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export search history',
      error: error.message
    });
  }
};
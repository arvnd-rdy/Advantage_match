const { Portfolio } = require('../models');

const portfolioController = {
  // Get all portfolio projects for the authenticated user
  async getMyPortfolio(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required',
        });
      }

      const portfolioItems = await Portfolio.findAll({
        where: { user_id: req.user.id },
        order: [['created_at', 'DESC']],
      });

      // Parse images JSON for each item and convert to frontend format
      const projects = portfolioItems.map((item) => {
        const itemData = item.toJSON();
        let images = [];

        try {
          images = itemData.images ? JSON.parse(itemData.images) : [];
        } catch {
          images = [];
        }

        return {
          id: String(itemData.id), // Frontend expects string ID
          title: itemData.title,
          description: itemData.description,
          time: itemData.time || '',
          location: itemData.location || '',
          images: images,
        };
      });

      res.json({
        success: true,
        message: 'Portfolio items retrieved successfully',
        data: { projects },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve portfolio items',
        error: error.message,
      });
    }
  },

  // Create a new portfolio project
  async createPortfolioProject(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required',
        });
      }

      const { title, description, time, location, images } = req.body;

      if (!title || !description) {
        return res.status(400).json({
          success: false,
          message: 'Title and description are required',
        });
      }

      // Convert images array to JSON string for storage
      const imagesJson = images ? JSON.stringify(images) : null;

      const newPortfolioItem = await Portfolio.create({
        user_id: req.user.id,
        title,
        description,
        time: time || null,
        location: location || null,
        images: imagesJson,
      });

      const createdItem = newPortfolioItem.toJSON();

      // Parse images back for response
      let parsedImages = [];
      try {
        parsedImages = createdItem.images ? JSON.parse(createdItem.images) : [];
      } catch {
        parsedImages = [];
      }

      res.status(201).json({
        success: true,
        message: 'Portfolio project created successfully',
        data: {
          project: {
            id: String(createdItem.id),
            title: createdItem.title,
            description: createdItem.description,
            time: createdItem.time || '',
            location: createdItem.location || '',
            images: parsedImages,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create portfolio project',
        error: error.message,
      });
    }
  },

  // Update an existing portfolio project
  async updatePortfolioProject(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required',
        });
      }

      const { id } = req.params;
      const { title, description, time, location, images } = req.body;

      if (!title || !description) {
        return res.status(400).json({
          success: false,
          message: 'Title and description are required',
        });
      }

      // Find the portfolio item and ensure it belongs to the authenticated user
      const portfolioItem = await Portfolio.findOne({
        where: {
          id: id,
          user_id: req.user.id,
        },
      });

      if (!portfolioItem) {
        return res.status(404).json({
          success: false,
          message: 'Portfolio project not found or access denied',
        });
      }

      // Convert images array to JSON string for storage
      const imagesJson = images ? JSON.stringify(images) : null;

      // Update the portfolio item
      await portfolioItem.update({
        title,
        description,
        time: time || null,
        location: location || null,
        images: imagesJson,
      });

      const updatedItem = portfolioItem.toJSON();

      // Parse images back for response
      let parsedImages = [];
      try {
        parsedImages = updatedItem.images ? JSON.parse(updatedItem.images) : [];
      } catch {
        parsedImages = [];
      }

      res.json({
        success: true,
        message: 'Portfolio project updated successfully',
        data: {
          project: {
            id: String(updatedItem.id),
            title: updatedItem.title,
            description: updatedItem.description,
            time: updatedItem.time || '',
            location: updatedItem.location || '',
            images: parsedImages,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update portfolio project',
        error: error.message,
      });
    }
  },

  // Delete a portfolio project
  async deletePortfolioProject(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'User authentication required',
        });
      }

      const { id } = req.params;

      // Find the portfolio item and ensure it belongs to the authenticated user
      const portfolioItem = await Portfolio.findOne({
        where: {
          id: id,
          user_id: req.user.id,
        },
      });

      if (!portfolioItem) {
        return res.status(404).json({
          success: false,
          message: 'Portfolio project not found or access denied',
        });
      }

      // Delete the portfolio item
      await portfolioItem.destroy();

      res.json({
        success: true,
        message: 'Portfolio project deleted successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete portfolio project',
        error: error.message,
      });
    }
  },

  // Get public portfolio for a user (no authentication required)
  async getPublicPortfolio(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
        });
      }

      const portfolioItems = await Portfolio.findAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
      });

      // Parse images JSON for each item and convert to frontend format
      const projects = portfolioItems.map((item) => {
        const itemData = item.toJSON();
        let images = [];

        try {
          images = itemData.images ? JSON.parse(itemData.images) : [];
        } catch {
          images = [];
        }

        return {
          id: String(itemData.id),
          title: itemData.title,
          description: itemData.description,
          time: itemData.time || '',
          location: itemData.location || '',
          images: images,
        };
      });

      res.json({
        success: true,
        message: 'Public portfolio retrieved successfully',
        data: { projects },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve public portfolio',
        error: error.message,
      });
    }
  },
};


// Placeholder functions for missing route handlers
portfolioController.getPublicProject = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getPublicProject' });
};

portfolioController.getFeaturedPortfolios = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getFeaturedPortfolios' });
};

portfolioController.uploadFiles = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: uploadFiles' });
};

portfolioController.deleteFile = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: deleteFile' });
};

portfolioController.updateProjectVisibility = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: updateProjectVisibility' });
};

portfolioController.toggleFeaturedProject = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: toggleFeaturedProject' });
};

portfolioController.getPortfolioAnalytics = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getPortfolioAnalytics' });
};

portfolioController.getProjectViews = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getProjectViews' });
};

portfolioController.getAllPortfolios = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: getAllPortfolios' });
};

portfolioController.moderatePortfolio = (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented: moderatePortfolio' });
};

module.exports = portfolioController;

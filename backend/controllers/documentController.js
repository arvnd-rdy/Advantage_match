const { Document, User, Contract, ConsultingRequest } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Create document
exports.createDocument = async (req, res) => {
  try {
    const {
      title,
      description,
      documentType,
      category,
      relatedEntityType,
      relatedEntityId,
      version,
      tags,
      isPublic,
      expiresAt
    } = req.body;

    const userId = req.user.id;

    if (!title || !documentType) {
      return res.status(400).json({
        success: false,
        message: 'Title and document type are required'
      });
    }

    let filePath = null;
    let fileSize = null;
    let mimeType = null;
    let originalName = null;

    // Handle file upload if present
    if (req.file) {
      filePath = req.file.path;
      fileSize = req.file.size;
      mimeType = req.file.mimetype;
      originalName = req.file.originalname;
    }

    const document = await Document.create({
      user_id: userId,
      title,
      description,
      document_type: documentType,
      category: category || 'general',
      file_path: filePath,
      file_size: fileSize,
      mime_type: mimeType,
      original_name: originalName,
      related_entity_type: relatedEntityType,
      related_entity_id: relatedEntityId,
      version: version || '1.0',
      tags: tags ? JSON.stringify(tags) : null,
      is_public: isPublic || false,
      expires_at: expiresAt,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'Document created successfully',
      data: { document }
    });

  } catch (error) {
    console.error('Create document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create document',
      error: error.message
    });
  }
};

// Get document by ID
exports.getDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const document = await Document.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ]
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check access permissions
    if (!document.is_public && document.user_id !== userId) {
      // Check if user has access through related entities
      let hasAccess = false;

      if (document.related_entity_type === 'contract' && document.related_entity_id) {
        const contract = await Contract.findOne({
          where: {
            id: document.related_entity_id,
            [Op.or]: [
              { consultant_id: userId },
              { organization_id: userId }
            ]
          }
        });
        hasAccess = !!contract;
      } else if (document.related_entity_type === 'consulting_request' && document.related_entity_id) {
        const request = await ConsultingRequest.findOne({
          where: {
            id: document.related_entity_id,
            organization_id: userId
          }
        });
        hasAccess = !!request;
      }

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized to access this document'
        });
      }
    }

    // Check if document has expired
    if (document.expires_at && new Date() > new Date(document.expires_at)) {
      return res.status(410).json({
        success: false,
        message: 'Document has expired'
      });
    }

    // Update view count
    await document.update({ 
      view_count: (document.view_count || 0) + 1,
      last_viewed_at: new Date()
    });

    res.json({
      success: true,
      data: { document }
    });

  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch document',
      error: error.message
    });
  }
};

// Get user's documents
exports.getUserDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      documentType, 
      category, 
      relatedEntityType,
      relatedEntityId,
      status,
      search,
      page = 1, 
      limit = 20, 
      sortBy = 'created_at', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { 
      user_id: userId,
      status: status || 'active'
    };

    // Apply filters
    if (documentType) {
      whereClause.document_type = documentType;
    }

    if (category) {
      whereClause.category = category;
    }

    if (relatedEntityType) {
      whereClause.related_entity_type = relatedEntityType;
    }

    if (relatedEntityId) {
      whereClause.related_entity_id = relatedEntityId;
    }

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { tags: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Document.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        documents: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch documents',
      error: error.message
    });
  }
};

// Update document
exports.updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    const document = await Document.findByPk(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Only document owner can update
    if (document.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this document'
      });
    }

    // Parse tags if provided
    if (updateData.tags && Array.isArray(updateData.tags)) {
      updateData.tags = JSON.stringify(updateData.tags);
    }

    // Handle file replacement
    if (req.file) {
      // Delete old file if exists
      if (document.file_path && fs.existsSync(document.file_path)) {
        fs.unlinkSync(document.file_path);
      }
      
      updateData.file_path = req.file.path;
      updateData.file_size = req.file.size;
      updateData.mime_type = req.file.mimetype;
      updateData.original_name = req.file.originalname;
      updateData.updated_at = new Date();
    }

    await document.update(updateData);

    res.json({
      success: true,
      message: 'Document updated successfully',
      data: { document }
    });

  } catch (error) {
    console.error('Update document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update document',
      error: error.message
    });
  }
};

// Download document
exports.downloadDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const document = await Document.findByPk(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check access permissions (same logic as getDocument)
    if (!document.is_public && document.user_id !== userId) {
      let hasAccess = false;

      if (document.related_entity_type === 'contract' && document.related_entity_id) {
        const contract = await Contract.findOne({
          where: {
            id: document.related_entity_id,
            [Op.or]: [
              { consultant_id: userId },
              { organization_id: userId }
            ]
          }
        });
        hasAccess = !!contract;
      } else if (document.related_entity_type === 'consulting_request' && document.related_entity_id) {
        const request = await ConsultingRequest.findOne({
          where: {
            id: document.related_entity_id,
            organization_id: userId
          }
        });
        hasAccess = !!request;
      }

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'Unauthorized to download this document'
        });
      }
    }

    // Check if document has expired
    if (document.expires_at && new Date() > new Date(document.expires_at)) {
      return res.status(410).json({
        success: false,
        message: 'Document has expired'
      });
    }

    // Check if file exists
    if (!document.file_path || !fs.existsSync(document.file_path)) {
      return res.status(404).json({
        success: false,
        message: 'Document file not found'
      });
    }

    // Update download count
    await document.update({ 
      download_count: (document.download_count || 0) + 1,
      last_downloaded_at: new Date()
    });

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${document.original_name || document.title}"`);
    res.setHeader('Content-Type', document.mime_type || 'application/octet-stream');
    
    // Stream file to response
    const fileStream = fs.createReadStream(document.file_path);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download document',
      error: error.message
    });
  }
};

// Delete document
exports.deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const document = await Document.findByPk(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Only document owner can delete
    if (document.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this document'
      });
    }

    // Soft delete - mark as deleted
    await document.update({ 
      status: 'deleted',
      deleted_at: new Date()
    });

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });

  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete document',
      error: error.message
    });
  }
};

// Share document
exports.shareDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { shareType, expiresAt, shareWithUsers } = req.body;

    const document = await Document.findByPk(id);
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Only document owner can share
    if (document.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to share this document'
      });
    }

    const updateData = {};
    
    if (shareType === 'public') {
      updateData.is_public = true;
    } else if (shareType === 'link') {
      // Generate share token
      updateData.share_token = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 10)}`;
      updateData.share_expires_at = expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default
    }

    if (shareWithUsers && Array.isArray(shareWithUsers)) {
      updateData.shared_with_users = JSON.stringify(shareWithUsers);
    }

    await document.update(updateData);

    let shareUrl = '';
    if (shareType === 'public') {
      shareUrl = `${req.protocol}://${req.get('host')}/api/documents/${id}/download`;
    } else if (shareType === 'link') {
      shareUrl = `${req.protocol}://${req.get('host')}/api/documents/shared/${document.share_token}`;
    }

    res.json({
      success: true,
      message: 'Document shared successfully',
      data: { 
        shareType,
        shareUrl,
        expiresAt: document.share_expires_at
      }
    });

  } catch (error) {
    console.error('Share document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share document',
      error: error.message
    });
  }
};

// Get documents by category
exports.getDocumentsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    const documents = await Document.findAll({
      where: {
        user_id: userId,
        category,
        status: 'active'
      },
      limit: parseInt(limit),
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: { documents }
    });

  } catch (error) {
    console.error('Get documents by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch documents by category',
      error: error.message
    });
  }
};

// Get document statistics
exports.getDocumentStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalDocuments = await Document.count({
      where: { user_id: userId, status: 'active' }
    });

    const totalSize = await Document.sum('file_size', {
      where: { user_id: userId, status: 'active' }
    });

    const categoryStats = await Document.findAll({
      attributes: [
        'category',
        [Document.sequelize.fn('COUNT', Document.sequelize.col('id')), 'count'],
        [Document.sequelize.fn('SUM', Document.sequelize.col('file_size')), 'size']
      ],
      where: { user_id: userId, status: 'active' },
      group: ['category'],
      raw: true
    });

    const typeStats = await Document.findAll({
      attributes: [
        'document_type',
        [Document.sequelize.fn('COUNT', Document.sequelize.col('id')), 'count']
      ],
      where: { user_id: userId, status: 'active' },
      group: ['document_type'],
      raw: true
    });

    const recentDocuments = await Document.findAll({
      where: { user_id: userId, status: 'active' },
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'title', 'document_type', 'category', 'created_at']
    });

    res.json({
      success: true,
      data: {
        totalDocuments,
        totalSize: totalSize || 0,
        totalSizeMB: Math.round((totalSize || 0) / (1024 * 1024) * 100) / 100,
        categoryStats,
        typeStats,
        recentDocuments
      }
    });

  } catch (error) {
    console.error('Get document stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch document statistics',
      error: error.message
    });
  }
};
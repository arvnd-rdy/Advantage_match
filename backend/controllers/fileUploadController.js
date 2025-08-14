const { FileUpload, User } = require('../models');
const path = require('path');
const fs = require('fs');
const { Op } = require('sequelize');

// Upload file
exports.uploadFile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fileType, description, category, relatedEntityType, relatedEntityId } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const file = req.file;
    
    // Validate file type based on category
    const allowedTypes = {
      'profile': ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
      'document': ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
      'portfolio': ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'],
      'contract': ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      'invoice': ['application/pdf'],
      'general': ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    };

    const categoryTypes = allowedTypes[category] || allowedTypes['general'];
    
    if (!categoryTypes.includes(file.mimetype)) {
      // Clean up uploaded file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      
      return res.status(400).json({
        success: false,
        message: `Invalid file type for ${category} category`
      });
    }

    // Generate file URL
    const fileName = file.filename;
    const fileUrl = `/uploads/${fileName}`;

    const fileUpload = await FileUpload.create({
      user_id: userId,
      original_name: file.originalname,
      file_name: fileName,
      file_path: file.path,
      file_url: fileUrl,
      file_size: file.size,
      mime_type: file.mimetype,
      file_type: fileType || 'general',
      category: category || 'general',
      description,
      related_entity_type: relatedEntityType,
      related_entity_id: relatedEntityId,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: { 
        file: {
          id: fileUpload.id,
          originalName: fileUpload.original_name,
          fileName: fileUpload.file_name,
          fileUrl: fileUpload.file_url,
          fileSize: fileUpload.file_size,
          mimeType: fileUpload.mime_type,
          category: fileUpload.category,
          description: fileUpload.description
        }
      }
    });

  } catch (error) {
    // Clean up file if database operation fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    console.error('Upload file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file',
      error: error.message
    });
  }
};

// Get file by ID
exports.getFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await FileUpload.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name']
        }
      ]
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check if user has access to this file
    // Users can access their own files, or files shared with them
    if (file.user_id !== userId && !file.is_public) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to access this file'
      });
    }

    res.json({
      success: true,
      data: { file }
    });

  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch file',
      error: error.message
    });
  }
};

// Download file
exports.downloadFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await FileUpload.findByPk(id);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check access permissions
    if (file.user_id !== userId && !file.is_public) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to download this file'
      });
    }

    // Check if file exists on disk
    if (!fs.existsSync(file.file_path)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Update download count
    await file.update({ 
      download_count: (file.download_count || 0) + 1,
      last_accessed_at: new Date()
    });

    // Set appropriate headers
    res.setHeader('Content-Disposition', `attachment; filename="${file.original_name}"`);
    res.setHeader('Content-Type', file.mime_type);
    
    // Stream file to response
    const fileStream = fs.createReadStream(file.file_path);
    fileStream.pipe(res);

  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: error.message
    });
  }
};

// Get user's files
exports.getUserFiles = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      category, 
      fileType, 
      relatedEntityType, 
      relatedEntityId,
      page = 1, 
      limit = 20, 
      sortBy = 'created_at', 
      sortOrder = 'DESC' 
    } = req.query;
    
    const offset = (page - 1) * limit;
    const whereClause = { 
      user_id: userId,
      status: 'active'
    };

    // Apply filters
    if (category) {
      whereClause.category = category;
    }

    if (fileType) {
      whereClause.file_type = fileType;
    }

    if (relatedEntityType) {
      whereClause.related_entity_type = relatedEntityType;
    }

    if (relatedEntityId) {
      whereClause.related_entity_id = relatedEntityId;
    }

    const { count, rows } = await FileUpload.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sortBy, sortOrder.toUpperCase()]]
    });

    res.json({
      success: true,
      data: {
        files: rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: count,
          total_pages: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch files',
      error: error.message
    });
  }
};

// Update file metadata
exports.updateFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { description, category, isPublic, relatedEntityType, relatedEntityId } = req.body;

    const file = await FileUpload.findByPk(id);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Only file owner can update
    if (file.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this file'
      });
    }

    const updateData = {};
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (isPublic !== undefined) updateData.is_public = isPublic;
    if (relatedEntityType !== undefined) updateData.related_entity_type = relatedEntityType;
    if (relatedEntityId !== undefined) updateData.related_entity_id = relatedEntityId;

    await file.update(updateData);

    res.json({
      success: true,
      message: 'File updated successfully',
      data: { file }
    });

  } catch (error) {
    console.error('Update file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update file',
      error: error.message
    });
  }
};

// Delete file
exports.deleteFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const file = await FileUpload.findByPk(id);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Only file owner can delete
    if (file.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to delete this file'
      });
    }

    // Soft delete - mark as deleted
    await file.update({ 
      status: 'deleted',
      deleted_at: new Date()
    });

    // Optionally delete physical file
    // if (fs.existsSync(file.file_path)) {
    //   fs.unlinkSync(file.file_path);
    // }

    res.json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
};

// Get files by category
exports.getFilesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    const files = await FileUpload.findAll({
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
      data: { files }
    });

  } catch (error) {
    console.error('Get files by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch files by category',
      error: error.message
    });
  }
};

// Get file statistics
exports.getFileStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalFiles = await FileUpload.count({
      where: { user_id: userId, status: 'active' }
    });

    const totalSize = await FileUpload.sum('file_size', {
      where: { user_id: userId, status: 'active' }
    });

    const categoryStats = await FileUpload.findAll({
      attributes: [
        'category',
        [FileUpload.sequelize.fn('COUNT', FileUpload.sequelize.col('id')), 'count'],
        [FileUpload.sequelize.fn('SUM', FileUpload.sequelize.col('file_size')), 'size']
      ],
      where: { user_id: userId, status: 'active' },
      group: ['category'],
      raw: true
    });

    const recentFiles = await FileUpload.findAll({
      where: { user_id: userId, status: 'active' },
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'original_name', 'category', 'file_size', 'created_at']
    });

    res.json({
      success: true,
      data: {
        totalFiles,
        totalSize: totalSize || 0,
        totalSizeMB: Math.round((totalSize || 0) / (1024 * 1024) * 100) / 100,
        categoryStats,
        recentFiles
      }
    });

  } catch (error) {
    console.error('Get file stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch file statistics',
      error: error.message
    });
  }
};

// Share file (make public or generate share link)
exports.shareFile = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { shareType, expiresAt } = req.body;

    const file = await FileUpload.findByPk(id);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Only file owner can share
    if (file.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to share this file'
      });
    }

    const updateData = {};
    
    if (shareType === 'public') {
      updateData.is_public = true;
    } else if (shareType === 'link') {
      // Generate share token
      updateData.share_token = `share_${Date.now()}_${Math.random().toString(36).substr(2, 10)}`;
      updateData.share_expires_at = expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default
    }

    await file.update(updateData);

    let shareUrl = '';
    if (shareType === 'public') {
      shareUrl = `${req.protocol}://${req.get('host')}/api/files/${id}/download`;
    } else if (shareType === 'link') {
      shareUrl = `${req.protocol}://${req.get('host')}/api/files/shared/${file.share_token}`;
    }

    res.json({
      success: true,
      message: 'File shared successfully',
      data: { 
        shareType,
        shareUrl,
        expiresAt: file.share_expires_at
      }
    });

  } catch (error) {
    console.error('Share file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to share file',
      error: error.message
    });
  }
};
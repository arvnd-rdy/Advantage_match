const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Create upload directories
const createUploadDirs = () => {
  const dirs = [
    'uploads/documents',
    'uploads/contracts',
    'uploads/invoices',
    'uploads/attachments',
    'uploads/general',
    'uploads/temp'
  ];
  
  dirs.forEach(dir => {
    const dirPath = path.join(__dirname, '..', dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

createUploadDirs();

// File type configurations
const fileTypeConfigs = {
  document: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv'
    ],
    maxSize: 10 * 1024 * 1024, // 10MB
    destination: 'uploads/documents'
  },
  contract: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    maxSize: 25 * 1024 * 1024, // 25MB
    destination: 'uploads/contracts'
  },
  invoice: {
    allowedTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png'
    ],
    maxSize: 5 * 1024 * 1024, // 5MB
    destination: 'uploads/invoices'
  },
  attachment: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/zip',
      'application/x-zip-compressed'
    ],
    maxSize: 15 * 1024 * 1024, // 15MB
    destination: 'uploads/attachments'
  },
  general: {
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ],
    maxSize: 10 * 1024 * 1024, // 10MB
    destination: 'uploads/general'
  }
};

// Generate secure filename
const generateSecureFilename = (originalName, userId) => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  const ext = path.extname(originalName);
  const safeName = path.basename(originalName, ext).replace(/[^a-zA-Z0-9]/g, '_');
  return `${userId}_${timestamp}_${random}_${safeName}${ext}`;
};

// Dynamic storage configuration
const dynamicStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const fileCategory = req.fileCategory || 'general';
    const config = fileTypeConfigs[fileCategory];
    const destPath = path.join(__dirname, '..', config.destination);
    cb(null, destPath);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || 'anonymous';
    const secureFilename = generateSecureFilename(file.originalname, userId);
    cb(null, secureFilename);
  }
});

// File filter factory
const createFileFilter = (category) => {
  return (req, file, cb) => {
    const config = fileTypeConfigs[category];
    
    if (!config) {
      return cb(new Error(`Invalid file category: ${category}`), false);
    }
    
    if (config.allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not allowed for ${category} uploads`), false);
    }
  };
};

// Create upload middleware factory
const createUploadMiddleware = (category, fieldName = 'file', maxFiles = 1) => {
  const config = fileTypeConfigs[category];
  
  if (!config) {
    throw new Error(`Invalid file category: ${category}`);
  }
  
  const uploadConfig = {
    storage: dynamicStorage,
    fileFilter: createFileFilter(category),
    limits: {
      fileSize: config.maxSize,
      files: maxFiles
    }
  };
  
  const upload = multer(uploadConfig);
  
  // Middleware to set category before multer processes
  const setCategory = (req, res, next) => {
    req.fileCategory = category;
    next();
  };
  
  if (maxFiles === 1) {
    return [setCategory, upload.single(fieldName)];
  } else {
    return [setCategory, upload.array(fieldName, maxFiles)];
  }
};

// Specific upload middlewares
const documentUpload = createUploadMiddleware('document', 'document');
const contractUpload = createUploadMiddleware('contract', 'contract');
const invoiceUpload = createUploadMiddleware('invoice', 'invoice');
const attachmentUpload = createUploadMiddleware('attachment', 'attachments', 10);
const generalUpload = createUploadMiddleware('general', 'file');

// Multiple document upload
const multipleDocumentUpload = createUploadMiddleware('document', 'documents', 5);

// File validation middleware
const validateUploadedFiles = (req, res, next) => {
  try {
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }
    
    const files = req.files || [req.file];
    const validatedFiles = [];
    
    for (const file of files) {
      // Additional security checks
      if (file.size === 0) {
        return res.status(400).json({
          success: false,
          message: 'Empty files are not allowed'
        });
      }
      
      // Check for executable files
      const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.com', '.pif', '.vbs', '.js', '.jar'];
      const fileExt = path.extname(file.originalname).toLowerCase();
      
      if (dangerousExtensions.includes(fileExt)) {
        return res.status(400).json({
          success: false,
          message: 'Executable files are not allowed'
        });
      }
      
      validatedFiles.push({
        originalName: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size,
        mimetype: file.mimetype,
        url: `/uploads/${req.fileCategory}/${file.filename}`
      });
    }
    
    req.validatedFiles = validatedFiles;
    next();
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'File validation failed',
      error: error.message
    });
  }
};

// Error handling middleware for multer
const handleUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        return res.status(400).json({
          success: false,
          message: 'File too large. Check size limits for your file type.'
        });
      case 'LIMIT_FILE_COUNT':
        return res.status(400).json({
          success: false,
          message: 'Too many files uploaded.'
        });
      case 'LIMIT_UNEXPECTED_FILE':
        return res.status(400).json({
          success: false,
          message: 'Unexpected file field.'
        });
      default:
        return res.status(400).json({
          success: false,
          message: 'Upload error: ' + err.message
        });
    }
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
};

// Clean up temp files
const cleanupTempFiles = (files) => {
  if (!files) return;
  
  const fileArray = Array.isArray(files) ? files : [files];
  
  fileArray.forEach(file => {
    if (file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (error) {
        console.error('Failed to cleanup temp file:', error);
      }
    }
  });
};

// File cleanup middleware for failed requests
const cleanupOnError = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    if (res.statusCode >= 400) {
      cleanupTempFiles(req.files || req.file);
    }
    return originalSend.call(this, data);
  };
  
  next();
};

// Get file info helper
const getFileInfo = (filename, category) => {
  const config = fileTypeConfigs[category] || fileTypeConfigs.general;
  const filePath = path.join(__dirname, '..', config.destination, filename);
  
  if (!fs.existsSync(filePath)) {
    return null;
  }
  
  const stats = fs.statSync(filePath);
  
  return {
    filename,
    path: filePath,
    size: stats.size,
    url: `/uploads/${category}/${filename}`,
    created: stats.birthtime,
    modified: stats.mtime
  };
};

// Serve files middleware
const serveFile = (category) => {
  return (req, res) => {
    const { filename } = req.params;
    const userId = req.user?.id;
    
    // Security check: ensure user can access this file
    if (!filename.startsWith(`${userId}_`)) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to access this file'
      });
    }
    
    const fileInfo = getFileInfo(filename, category);
    
    if (!fileInfo) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }
    
    res.sendFile(fileInfo.path);
  };
};

module.exports = {
  fileTypeConfigs,
  createUploadMiddleware,
  documentUpload,
  contractUpload,
  invoiceUpload,
  attachmentUpload,
  generalUpload,
  multipleDocumentUpload,
  validateUploadedFiles,
  handleUploadErrors,
  cleanupTempFiles,
  cleanupOnError,
  getFileInfo,
  serveFile,
  generateSecureFilename
};
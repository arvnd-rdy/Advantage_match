const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const createUploadDir = (dir) => {
  const fullPath = path.join(__dirname, '..', 'uploads', dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  return fullPath;
};

// Storage configuration for different file types
const createStorage = (subDir) => multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, createUploadDir(subDir));
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    cb(null, `${subDir}-${userId}-${timestamp}-${name}${ext}`);
  }
});

// File upload configurations
const profileUpload = multer({
  storage: createStorage('profiles'),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

const documentUpload = multer({
  storage: createStorage('documents'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

const generalUpload = multer({
  storage: createStorage('general'),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

// All routes require authentication
router.use(authenticateToken);

// Middleware to add file processing
const { upload, processAvatar } = require('../middleware/upload');

// Profile image uploads - matching frontend API calls
router.post('/profile-photo', upload, processAvatar, uploadController.uploadProfilePhoto);
router.post('/organization-logo', upload, processAvatar, uploadController.uploadOrganizationLogo);
router.delete('/file/:filename', uploadController.deleteUploadedFile);

// Legacy routes
router.post('/profile-image', profileUpload.single('image'), uploadController.uploadProfileImage);
router.post('/company-logo', profileUpload.single('logo'), uploadController.uploadCompanyLogo);

// Document uploads
router.post('/documents', documentUpload.array('documents', 5), uploadController.uploadDocuments);
router.post('/resume', documentUpload.single('resume'), uploadController.uploadResume);
router.post('/contract', documentUpload.single('contract'), uploadController.uploadContract);

// General file uploads
router.post('/general', generalUpload.array('files', 10), uploadController.uploadGeneralFiles);
router.post('/temp', generalUpload.single('file'), uploadController.uploadTempFile);

// File management
router.get('/my-files', uploadController.getMyFiles);
router.get('/file/:fileId', uploadController.getFileDetails);
router.delete('/file/:fileId', uploadController.deleteFile);
router.put('/file/:fileId/name', uploadController.renameFile);

// File serving with access control
router.get('/serve/:fileId', uploadController.serveFile);
router.get('/download/:fileId', uploadController.downloadFile);
router.get('/preview/:fileId', uploadController.previewFile);

// Batch operations
router.post('/batch-upload', generalUpload.array('files', 20), uploadController.batchUpload);
router.delete('/batch-delete', uploadController.batchDelete);

// File validation and processing
router.post('/validate', uploadController.validateFile);
router.post('/process/:fileId', uploadController.processFile);

module.exports = router;
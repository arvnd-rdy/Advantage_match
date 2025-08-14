const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { authenticateToken, requireRole } = require('../middleware/auth');
const consultingRequestController = require('../controllers/consultingRequestController');
const { 
  createUploadMiddleware, 
  handleUploadErrors, 
  cleanupOnError,
  serveFile 
} = require('../middleware/fileUpload');

// Create specialized upload middleware for consulting requests
// Handle multiple files in 'files' field
const consultingRequestUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const destPath = path.join(__dirname, '..', 'uploads', 'documents');
      if (!fs.existsSync(destPath)) {
        fs.mkdirSync(destPath, { recursive: true });
      }
      cb(null, destPath);
    },
    filename: (req, file, cb) => {
      const userId = req.user?.id || 'unknown';
      const timestamp = Date.now();
      const random = require('crypto').randomBytes(8).toString('hex');  
      const ext = path.extname(file.originalname);
      const name = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
      cb(null, `${userId}_${timestamp}_${random}_${name}${ext}`);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, TXT, CSV files are allowed.'));
    }
  }
}).array('files', 6);

// Public routes (for consultants to browse)
router.get('/public', consultingRequestController.getPublicRequests);
router.get('/public/featured', consultingRequestController.getFeaturedRequests);
router.get('/public/by-skills/:skills', consultingRequestController.getRequestsBySkills);
router.get('/public/:id', consultingRequestController.getPublicRequestById);

// Protected routes (require authentication)
router.use(authenticateToken);

// Organization routes (for managing their own requests)
router.post('/', requireRole(['organization']), consultingRequestUpload, (err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      success: false,
      message: 'File upload error: ' + err.message
    });
  }
  next();
}, consultingRequestController.createRequest);
router.post('/draft', requireRole(['organization']), consultingRequestController.saveDraft);
router.get('/my-requests', requireRole(['organization']), consultingRequestController.getOrganizationRequests);
router.get('/my-drafts', requireRole(['organization']), consultingRequestController.getOrganizationDrafts);
router.put('/:id', requireRole(['organization']), consultingRequestUpload, (err, req, res, next) => {
  if (err) {
    return res.status(400).json({
      success: false,
      message: 'File upload error: ' + err.message
    });
  }
  next();
}, consultingRequestController.updateRequest);
router.put('/:id/status', requireRole(['organization']), consultingRequestController.updateRequestStatus);
router.delete('/:id', requireRole(['organization']), consultingRequestController.deleteRequest);

// Consultant routes (for viewing and applying)
router.get('/available', requireRole(['consultant']), consultingRequestController.getAvailableRequests);
router.get('/:id/application-status', requireRole(['consultant']), consultingRequestController.checkApplicationStatus);
router.post('/:id/apply', requireRole(['consultant']), consultingRequestController.applyToRequest);
router.get('/my-applications', requireRole(['consultant']), consultingRequestController.getMyApplications);
router.put('/applications/:applicationId', requireRole(['consultant']), consultingRequestController.updateApplication);
router.delete('/applications/:applicationId', requireRole(['consultant']), consultingRequestController.withdrawApplication);

// Common routes (both roles)
router.get('/:id', consultingRequestController.getRequestById);
router.get('/:id/applications', consultingRequestController.getRequestApplications);
router.post('/:id/bookmark', consultingRequestController.bookmarkRequest);
router.delete('/:id/bookmark', consultingRequestController.removeBookmark);
router.get('/bookmarks/my', consultingRequestController.getMyBookmarks);

// File serving routes (with authentication)
router.get('/files/:filename', serveFile('document'));

// Admin routes
router.get('/admin/all', requireRole(['admin']), consultingRequestController.getAllConsultingRequests);
router.put('/admin/:id/moderate', requireRole(['admin']), consultingRequestController.moderateRequest);

module.exports = router;

const express = require('express');
const portfolioController = require('../controllers/portfolioController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Ensure portfolio uploads directory exists
const portfolioUploadsDir = path.join(__dirname, '..', 'uploads', 'portfolio');
if (!fs.existsSync(portfolioUploadsDir)) {
  fs.mkdirSync(portfolioUploadsDir, { recursive: true });
}

// File upload configuration
const storage = multer.diskStorage({
  destination: portfolioUploadsDir,
  filename: (req, file, cb) => {
    const userId = req.user?.id || 'unknown';
    const timestamp = Date.now();
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `portfolio-${userId}-${timestamp}-${sanitizedName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  },
});

// Public routes
router.get('/public/:userId', portfolioController.getPublicPortfolio);
router.get('/public/:userId/project/:projectId', portfolioController.getPublicProject);
router.get('/featured', portfolioController.getFeaturedPortfolios);

// Protected routes (require authentication)
router.use(authenticateToken);

// File upload routes
router.post('/upload', requireRole(['consultant']), upload.array('files', 10), portfolioController.uploadFiles);
router.delete('/files/:fileId', requireRole(['consultant']), portfolioController.deleteFile);

// Portfolio management routes
router.get('/me', requireRole(['consultant']), portfolioController.getMyPortfolio);
router.post('/', requireRole(['consultant']), portfolioController.createPortfolioProject);
router.put('/:id', requireRole(['consultant']), portfolioController.updatePortfolioProject);
router.delete('/:id', requireRole(['consultant']), portfolioController.deletePortfolioProject);
router.put('/:id/visibility', requireRole(['consultant']), portfolioController.updateProjectVisibility);
router.put('/:id/featured', requireRole(['consultant']), portfolioController.toggleFeaturedProject);

// Portfolio analytics
router.get('/me/analytics', requireRole(['consultant']), portfolioController.getPortfolioAnalytics);
router.get('/me/project/:id/views', requireRole(['consultant']), portfolioController.getProjectViews);

// Admin routes
router.get('/admin/all', requireRole(['admin']), portfolioController.getAllPortfolios);
router.put('/admin/:id/moderate', requireRole(['admin']), portfolioController.moderatePortfolio);

module.exports = router;
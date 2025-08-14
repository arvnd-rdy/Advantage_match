const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure portfolio uploads directory exists
const portfolioUploadsDir = path.join(__dirname, '..', 'uploads', 'portfolio');
if (!fs.existsSync(portfolioUploadsDir)) {
  fs.mkdirSync(portfolioUploadsDir, { recursive: true });
}

// Configure multer storage for portfolio images
const portfolioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, portfolioUploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-userid-originalname
    const userId = req.user?.id || 'unknown';
    const timestamp = Date.now();
    const sanitizedOriginalName = file.originalname.replace(
      /[^a-zA-Z0-9.-]/g,
      '_'
    );
    const uniqueName = `portfolio-${userId}-${timestamp}-${sanitizedOriginalName}`;
    cb(null, uniqueName);
  },
});

// File filter to only allow images
const portfolioFileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed'), false);
  }
};

// Configure multer for portfolio images
const portfolioUpload = multer({
  storage: portfolioStorage,
  fileFilter: portfolioFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per file
    files: 10, // Maximum 10 files per upload
  },
});

// Middleware for single portfolio image upload
const uploadPortfolioImage = portfolioUpload.single('image');

// Middleware for multiple portfolio images upload
const uploadPortfolioImages = portfolioUpload.array('images', 10);

// Error handling middleware for portfolio uploads
const handlePortfolioUploadErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB per image.',
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 10 images per upload.',
      });
    }
    return res.status(400).json({
      success: false,
      message: 'Upload error: ' + err.message,
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  next();
};

// Helper function to delete portfolio file
const deletePortfolioFile = (filename) => {
  const filePath = path.join(portfolioUploadsDir, filename);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      return true;
    } catch {
      return false;
    }
  }
  return false;
};

// Helper function to get portfolio image URL
const getPortfolioImageUrl = (filename) => {
  return `/uploads/portfolio/${filename}`;
};

module.exports = {
  uploadPortfolioImage,
  uploadPortfolioImages,
  handlePortfolioUploadErrors,
  deletePortfolioFile,
  getPortfolioImageUrl,
};

const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads/avatars');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for memory storage (we'll process with sharp)
const storage = multer.memoryStorage();

// File filter to only allow images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Create multer upload instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Middleware to process and save avatar image
const processAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided',
      });
    }

    // Generate unique filename
    const userId = req.userId || req.user?.id; // Support both auth patterns
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User authentication required',
      });
    }

    const fileName = `avatar-${userId}-${Date.now()}.jpg`;
    const filePath = path.join(uploadsDir, fileName);

    // Process image with sharp: resize, optimize, convert to JPEG
    await sharp(req.file.buffer)
      .resize(400, 400, {
        fit: 'cover',
        position: 'center',
      })
      .jpeg({
        quality: 90,
        progressive: true,
      })
      .toFile(filePath);

    // Add processed file info to request
    req.processedFile = {
      filename: fileName,
      path: filePath,
      url: `http://localhost:5000/uploads/avatars/${fileName}`, // Full URL for frontend access
    };

    next();
  } catch (error) {
    // Return error response for avatar processing failure
    res.status(500).json({
      success: false,
      message: 'Error processing image',
      error: error.message,
    });
  }
};

module.exports = {
  upload: upload.single('avatar'),
  processAvatar,
  // Placeholder for processLogo middleware
  processLogo: (req, res, next) => {
    // This is a placeholder. Implement actual logo processing as needed.
    next();
  },
  // Placeholder for consultant avatar upload
  uploadAvatar: (req, res, next) => {
    next();
  },
  removeAvatar: (req, res, next) => {
    next();
  },
};

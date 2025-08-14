const { body, param, query, validationResult } = require('express-validator');
const { ValidationError } = require('./errorHandler');

// Common validation rules
const commonValidations = {
  email: body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
    
  password: body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase, uppercase, and number'),
    
  name: (field) => body(field)
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage(`${field} must be 1-100 characters`)
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage(`${field} contains invalid characters`),
    
  phone: body('phoneNumber')
    .optional()
    .isMobilePhone()
    .withMessage('Valid phone number is required'),
    
  positiveNumber: (field) => body(field)
    .isFloat({ min: 0 })
    .withMessage(`${field} must be a positive number`),
    
  currency: body('currency')
    .optional()
    .isIn(['USD', 'CAD', 'EUR', 'GBP'])
    .withMessage('Invalid currency'),
    
  date: (field) => body(field)
    .isISO8601()
    .withMessage(`${field} must be a valid date`),
    
  mongoId: (field) => param(field)
    .isInt({ min: 1 })
    .withMessage(`${field} must be a valid ID`),
    
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100')
  ]
};

// User registration validation
const validateUserRegistration = [
  commonValidations.email,
  commonValidations.password,
  commonValidations.name('firstName'),
  commonValidations.name('lastName'),
  body('role')
    .isIn(['consultant', 'organization'])
    .withMessage('Role must be consultant or organization')
];

// User login validation
const validateUserLogin = [
  commonValidations.email,
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Consultant profile validation
const validateConsultantProfile = [
  body('bio')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Bio must be less than 2000 characters'),
  commonValidations.positiveNumber('hourlyRate'),
  body('yearsExperience')
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage('Years of experience must be 0-50'),
  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),
  body('availability')
    .optional()
    .isIn(['available', 'busy', 'unavailable'])
    .withMessage('Invalid availability status')
];

// Organization profile validation
const validateOrganizationProfile = [
  body('companyName')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Company name is required and must be less than 200 characters'),
  body('industry')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Industry must be less than 100 characters'),
  body('companySize')
    .optional()
    .isIn(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'])
    .withMessage('Invalid company size'),
  body('website')
    .optional()
    .isURL()
    .withMessage('Valid website URL is required')
];

// Consulting request validation
const validateConsultingRequest = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be 5-200 characters'),
  body('description')
    .trim()
    .isLength({ min: 50, max: 5000 })
    .withMessage('Description must be 50-5000 characters'),
  body('expertiseArea')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Expertise area must be less than 100 characters'),
  commonValidations.positiveNumber('budgetMin'),
  commonValidations.positiveNumber('budgetMax'),
  body('budgetMax')
    .custom((value, { req }) => {
      if (req.body.budgetMin && value < req.body.budgetMin) {
        throw new Error('Budget max must be greater than budget min');
      }
      return true;
    }),
  commonValidations.date('deadline'),
  body('experienceLevel')
    .optional()
    .isIn(['entry', 'mid', 'senior', 'expert'])
    .withMessage('Invalid experience level')
];

// Contract validation
const validateContract = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be 5-200 characters'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('Description must be less than 2000 characters'),
  commonValidations.positiveNumber('totalAmount'),
  commonValidations.date('startDate'),
  commonValidations.date('endDate'),
  body('endDate')
    .custom((value, { req }) => {
      if (req.body.startDate && new Date(value) <= new Date(req.body.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  body('contractType')
    .isIn(['fixed', 'hourly', 'milestone'])
    .withMessage('Invalid contract type')
];

// Invoice validation
const validateInvoice = [
  commonValidations.positiveNumber('amount'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description must be less than 1000 characters'),
  commonValidations.date('dueDate'),
  body('invoiceType')
    .isIn(['hourly', 'fixed', 'milestone', 'expense'])
    .withMessage('Invalid invoice type')
];

// Payment validation
const validatePayment = [
  commonValidations.positiveNumber('amount'),
  body('paymentMethod')
    .isIn(['bank_transfer', 'credit_card', 'paypal', 'stripe'])
    .withMessage('Invalid payment method'),
  body('paymentReference')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Payment reference must be less than 100 characters')
];

// Message validation
const validateMessage = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message content must be 1-2000 characters'),
  body('receiverId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Receiver ID must be a valid user ID')
];

// File upload validation
const validateFileUpload = [
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters'),
  body('category')
    .optional()
    .isIn(['document', 'contract', 'invoice', 'attachment', 'general'])
    .withMessage('Invalid file category')
];

// Search validation
const validateSearch = [
  query('query')
    .optional()
    .isLength({ min: 1, max: 200 })
    .withMessage('Search query must be 1-200 characters'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'updated_at', 'name', 'price', 'rating'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC')
];

// Notification validation
const validateNotification = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be 1-200 characters'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be 1-1000 characters'),
  body('type')
    .optional()
    .isIn(['info', 'success', 'warning', 'error', 'announcement'])
    .withMessage('Invalid notification type'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority level')
];

// Custom validation for arrays
const validateArray = (field, maxLength = 10) => {
  return body(field)
    .optional()
    .isArray({ max: maxLength })
    .withMessage(`${field} must be an array with max ${maxLength} items`);
};

// Custom validation for JSON fields
const validateJSON = (field) => {
  return body(field)
    .optional()
    .custom((value) => {
      try {
        JSON.parse(value);
        return true;
      } catch {
        throw new Error(`${field} must be valid JSON`);
      }
    });
};

// Sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Recursively sanitize object
  const sanitize = (obj) => {
    if (typeof obj === 'string') {
      return obj.trim();
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }
    if (obj && typeof obj === 'object') {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitize(value);
      }
      return sanitized;
    }
    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);
  next();
};

// Handle validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    
    throw new ValidationError('Validation failed', formattedErrors);
  }
  
  next();
};

// Dynamic validation based on operation
const validateOperation = (operation) => {
  const validations = {
    'user:register': validateUserRegistration,
    'user:login': validateUserLogin,
    'consultant:profile': validateConsultantProfile,
    'organization:profile': validateOrganizationProfile,
    'request:create': validateConsultingRequest,
    'contract:create': validateContract,
    'invoice:create': validateInvoice,
    'payment:create': validatePayment,
    'message:send': validateMessage,
    'file:upload': validateFileUpload,
    'search': validateSearch,
    'notification:create': validateNotification
  };
  
  return validations[operation] || [];
};

module.exports = {
  // Common validations
  commonValidations,
  
  // Specific validations
  validateUserRegistration,
  validateUserLogin,
  validateConsultantProfile,
  validateOrganizationProfile,
  validateConsultingRequest,
  validateContract,
  validateInvoice,
  validatePayment,
  validateMessage,
  validateFileUpload,
  validateSearch,
  validateNotification,
  
  // Utilities
  validateArray,
  validateJSON,
  sanitizeInput,
  handleValidationErrors,
  validateOperation
};
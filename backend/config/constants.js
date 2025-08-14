// Application constants
const APP_CONSTANTS = {
  // User roles
  USER_ROLES: {
    CONSULTANT: 'consultant',
    ORGANIZATION: 'organization',
    ADMIN: 'admin'
  },

  // Subscription plans
  SUBSCRIPTION_PLANS: {
    CONSULTANT: {
      BASIC: 'basic',
      PROFESSIONAL: 'professional',
      PREMIUM: 'premium'
    },
    ORGANIZATION: {
      BASIC: 'basic',
      BUSINESS: 'business',
      ENTERPRISE: 'enterprise'
    }
  },

  // Project statuses
  PROJECT_STATUS: {
    DRAFT: 'draft',
    ACTIVE: 'active',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    DISPUTED: 'disputed'
  },

  // Application statuses
  APPLICATION_STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    WITHDRAWN: 'withdrawn'
  },

  // File upload limits
  FILE_LIMITS: {
    AVATAR_SIZE: 5 * 1024 * 1024, // 5MB
    DOCUMENT_SIZE: 10 * 1024 * 1024, // 10MB
    PORTFOLIO_SIZE: 20 * 1024 * 1024, // 20MB
    MAX_FILES_PER_UPLOAD: 10
  },

  // Pagination
  PAGINATION: {
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
  },

  // Rate limiting
  RATE_LIMITS: {
    LOGIN_ATTEMPTS: 5,
    API_REQUESTS_PER_HOUR: 1000,
    EMAIL_SENDS_PER_HOUR: 10
  },

  // Notification types
  NOTIFICATION_TYPES: {
    PROJECT_INVITE: 'project_invite',
    PROJECT_UPDATE: 'project_update',
    MESSAGE_RECEIVED: 'message_received',
    PAYMENT_RECEIVED: 'payment_received',
    REVIEW_RECEIVED: 'review_received'
  },

  // Email types
  EMAIL_TYPES: {
    WELCOME: 'welcome',
    EMAIL_VERIFICATION: 'email_verification',
    PASSWORD_RESET: 'password_reset',
    PROJECT_NOTIFICATION: 'project_notification'
  }
};

module.exports = APP_CONSTANTS;
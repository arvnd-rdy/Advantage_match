const nodemailer = require('nodemailer');

// Email service configuration
const EMAIL_CONFIG = {
  service: process.env.EMAIL_SERVICE || 'sendgrid', // 'sendgrid', 'ses', 'smtp'
  
  // SendGrid configuration
  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY,
    from: process.env.FROM_EMAIL || 'noreply@yourplatform.com',
    fromName: process.env.FROM_NAME || 'Consulting Platform'
  },
  
  // AWS SES configuration
  ses: {
    region: process.env.AWS_REGION || 'us-east-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    from: process.env.FROM_EMAIL || 'noreply@yourplatform.com'
  },
  
  // SMTP configuration
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    from: process.env.FROM_EMAIL || 'noreply@yourplatform.com'
  }
};

// Email templates
const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  EMAIL_VERIFICATION: 'email-verification',
  PASSWORD_RESET: 'password-reset',
  PROJECT_INVITE: 'project-invite',
  PROJECT_COMPLETED: 'project-completed',
  NEW_MESSAGE: 'new-message',
  PAYMENT_RECEIVED: 'payment-received'
};

// Create transporter based on service
const createTransporter = () => {
  const service = EMAIL_CONFIG.service;
  
  switch (service) {
    case 'sendgrid':
      return nodemailer.createTransporter({
        service: 'SendGrid',
        auth: {
          user: 'apikey',
          pass: EMAIL_CONFIG.sendgrid.apiKey
        }
      });
      
    case 'ses':
      return nodemailer.createTransporter({
        SES: {
          aws: {
            region: EMAIL_CONFIG.ses.region,
            accessKeyId: EMAIL_CONFIG.ses.accessKeyId,
            secretAccessKey: EMAIL_CONFIG.ses.secretAccessKey
          }
        }
      });
      
    case 'smtp':
    default:
      return nodemailer.createTransporter(EMAIL_CONFIG.smtp);
  }
};

module.exports = {
  EMAIL_CONFIG,
  EMAIL_TEMPLATES,
  createTransporter
};
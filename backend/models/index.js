const sequelize = require('../config/sequelize');

// Import existing models
const User = require('./sequelize/UserSequelize');
const ConsultantProfile = require('./sequelize/ConsultantProfileSequelize');
const OrganizationProfile = require('./sequelize/OrganizationProfileSequelize');
const ConsultingRequest = require('./sequelize/ConsultingRequestSequelize');
const RequestApplication = require('./sequelize/RequestApplicationSequelize');
const Document = require('./sequelize/DocumentSequelize');
const SubscriptionPlan = require('./sequelize/SubscriptionPlanSequelize');
const UserSubscription = require('./sequelize/UserSubscriptionSequelize');
const Review = require('./sequelize/ReviewSequelize');
const SearchHistory = require('./sequelize/SearchHistorySequelize');
const Favorite = require('./sequelize/FavoriteSequelize');
const ConsultantAvailability = require('./sequelize/ConsultantAvailabilitySequelize');
const CalendarAvailability = require('./sequelize/CalendarAvailabilitySequelize');
const BlockedDate = require('./sequelize/BlockedDateSequelize');
const PlatformAnalytics = require('./sequelize/PlatformAnalyticsSequelize');
const Notification = require('./sequelize/NotificationSequelize');
const AdminAction = require('./sequelize/AdminActionSequelize');
const Portfolio = require('./sequelize/PortfolioSequelize');

// Import new models
const TokenBlacklist = require('./sequelize/TokenBlacklistSequelize');
const Message = require('./sequelize/MessageSequelize');
const Conversation = require('./sequelize/ConversationSequelize');
const Contract = require('./sequelize/ContractSequelize');
const Invoice = require('./sequelize/InvoiceSequelize');
const TimeLog = require('./sequelize/TimeLogSequelize');
const ProjectMilestone = require('./sequelize/ProjectMilestoneSequelize');
const FileUpload = require('./sequelize/FileUploadSequelize');
const Payment = require('./sequelize/PaymentSequelize');
const ActivityLog = require('./sequelize/ActivityLogSequelize');
const Meeting = require('./sequelize/MeetingSequelize');
const Proposal = require('./sequelize/ProposalSequelize');
const Dispute = require('./sequelize/DisputeSequelize');
const EmailTemplate = require('./sequelize/EmailTemplateSequelize');
const SystemSettings = require('./sequelize/SystemSettingsSequelize');
const AuditTrail = require('./sequelize/AuditTrailSequelize');
const PasswordReset = require('./sequelize/PasswordResetSequelize');
const ConnectionRequest = require('./sequelize/ConnectionRequestSequelize');

// ========== USER ASSOCIATIONS ==========
// User Profile Associations
User.hasOne(OrganizationProfile, { foreignKey: 'user_id', as: 'organizationProfile' });
OrganizationProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasOne(ConsultantProfile, { foreignKey: 'user_id', as: 'consultantProfile' });
ConsultantProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User Portfolio Associations
User.hasMany(Portfolio, { foreignKey: 'user_id', as: 'portfolioItems' });
Portfolio.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User Activity Associations
User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activities' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(AuditTrail, { foreignKey: 'user_id', as: 'auditTrails' });
AuditTrail.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(PasswordReset, { foreignKey: 'user_id', as: 'passwordResets' });
PasswordReset.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ========== CONSULTING ASSOCIATIONS ==========
// Consulting Request Associations
User.hasMany(ConsultingRequest, { foreignKey: 'organization_id', as: 'consultingRequests' });
ConsultingRequest.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

ConsultingRequest.hasMany(RequestApplication, { foreignKey: 'consulting_request_id', as: 'applications' });
RequestApplication.belongsTo(ConsultingRequest, { foreignKey: 'consulting_request_id', as: 'consultingRequest' });

User.hasMany(RequestApplication, { foreignKey: 'consultant_id', as: 'applications' });
RequestApplication.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

// Proposal Associations
User.hasMany(Proposal, { foreignKey: 'consultant_id', as: 'sentProposals' });
Proposal.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(Proposal, { foreignKey: 'organization_id', as: 'receivedProposals' });
Proposal.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

ConsultingRequest.hasMany(Proposal, { foreignKey: 'consulting_request_id', as: 'proposals' });
Proposal.belongsTo(ConsultingRequest, { foreignKey: 'consulting_request_id', as: 'consultingRequest' });

// ========== CONTRACT ASSOCIATIONS ==========
// Contract Associations
User.hasMany(Contract, { foreignKey: 'consultant_id', as: 'consultantContracts' });
Contract.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(Contract, { foreignKey: 'organization_id', as: 'organizationContracts' });
Contract.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

ConsultingRequest.hasMany(Contract, { foreignKey: 'consulting_request_id', as: 'contracts' });
Contract.belongsTo(ConsultingRequest, { foreignKey: 'consulting_request_id', as: 'consultingRequest' });

Proposal.hasOne(Contract, { foreignKey: 'proposal_id', as: 'contract' });
Contract.belongsTo(Proposal, { foreignKey: 'proposal_id', as: 'proposal' });

// Contract Milestone Associations
Contract.hasMany(ProjectMilestone, { foreignKey: 'contract_id', as: 'milestones' });
ProjectMilestone.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

User.hasMany(ProjectMilestone, { foreignKey: 'consultant_id', as: 'consultantMilestones' });
ProjectMilestone.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(ProjectMilestone, { foreignKey: 'organization_id', as: 'organizationMilestones' });
ProjectMilestone.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

// ========== FINANCIAL ASSOCIATIONS ==========
// Invoice Associations
Contract.hasMany(Invoice, { foreignKey: 'contract_id', as: 'invoices' });
Invoice.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

User.hasMany(Invoice, { foreignKey: 'consultant_id', as: 'consultantInvoices' });
Invoice.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(Invoice, { foreignKey: 'organization_id', as: 'organizationInvoices' });
Invoice.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

ProjectMilestone.hasOne(Invoice, { foreignKey: 'milestone_id', as: 'invoice' });
Invoice.belongsTo(ProjectMilestone, { foreignKey: 'milestone_id', as: 'milestone' });

// Payment Associations
Invoice.hasMany(Payment, { foreignKey: 'invoice_id', as: 'payments' });
Payment.belongsTo(Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

Contract.hasMany(Payment, { foreignKey: 'contract_id', as: 'payments' });
Payment.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

User.hasMany(Payment, { foreignKey: 'consultant_id', as: 'consultantPayments' });
Payment.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(Payment, { foreignKey: 'organization_id', as: 'organizationPayments' });
Payment.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

// TimeLog Associations
Contract.hasMany(TimeLog, { foreignKey: 'contract_id', as: 'timeLogs' });
TimeLog.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

User.hasMany(TimeLog, { foreignKey: 'consultant_id', as: 'consultantTimeLogs' });
TimeLog.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(TimeLog, { foreignKey: 'organization_id', as: 'organizationTimeLogs' });
TimeLog.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

Invoice.hasMany(TimeLog, { foreignKey: 'invoice_id', as: 'timeLogs' });
TimeLog.belongsTo(Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

// ========== COMMUNICATION ASSOCIATIONS ==========
// Conversation Associations
User.hasMany(Conversation, { foreignKey: 'participant_1_id', as: 'conversationsAsParticipant1' });
Conversation.belongsTo(User, { foreignKey: 'participant_1_id', as: 'participant1' });

User.hasMany(Conversation, { foreignKey: 'participant_2_id', as: 'conversationsAsParticipant2' });
Conversation.belongsTo(User, { foreignKey: 'participant_2_id', as: 'participant2' });

// Message Associations
Conversation.hasMany(Message, { foreignKey: 'conversation_id', as: 'messages' });
Message.belongsTo(Conversation, { foreignKey: 'conversation_id', as: 'conversation' });

User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });

User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiver_id', as: 'receiver' });

// Meeting Associations
User.hasMany(Meeting, { foreignKey: 'consultant_id', as: 'consultantMeetings' });
Meeting.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(Meeting, { foreignKey: 'organization_id', as: 'organizationMeetings' });
Meeting.belongsTo(User, { foreignKey: 'organization_id', as: 'organization' });

Contract.hasMany(Meeting, { foreignKey: 'contract_id', as: 'meetings' });
Meeting.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

ConsultingRequest.hasMany(Meeting, { foreignKey: 'consulting_request_id', as: 'meetings' });
Meeting.belongsTo(ConsultingRequest, { foreignKey: 'consulting_request_id', as: 'consultingRequest' });

// ========== DISPUTE ASSOCIATIONS ==========
User.hasMany(Dispute, { foreignKey: 'initiator_id', as: 'initiatedDisputes' });
Dispute.belongsTo(User, { foreignKey: 'initiator_id', as: 'initiator' });

User.hasMany(Dispute, { foreignKey: 'respondent_id', as: 'respondentDisputes' });
Dispute.belongsTo(User, { foreignKey: 'respondent_id', as: 'respondent' });

Contract.hasMany(Dispute, { foreignKey: 'contract_id', as: 'disputes' });
Dispute.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' });

Invoice.hasMany(Dispute, { foreignKey: 'invoice_id', as: 'disputes' });
Dispute.belongsTo(Invoice, { foreignKey: 'invoice_id', as: 'invoice' });

Payment.hasMany(Dispute, { foreignKey: 'payment_id', as: 'disputes' });
Dispute.belongsTo(Payment, { foreignKey: 'payment_id', as: 'payment' });

// ========== AVAILABILITY ASSOCIATIONS ==========
User.hasMany(ConsultantAvailability, { foreignKey: 'consultant_id', as: 'availability' });
ConsultantAvailability.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(CalendarAvailability, { foreignKey: 'consultant_id', as: 'calendarAvailability' });
CalendarAvailability.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

User.hasMany(BlockedDate, { foreignKey: 'consultant_id', as: 'blockedDates' });
BlockedDate.belongsTo(User, { foreignKey: 'consultant_id', as: 'consultant' });

// ========== FILE ASSOCIATIONS ==========
User.hasMany(FileUpload, { foreignKey: 'user_id', as: 'files' });
FileUpload.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ========== SUBSCRIPTION ASSOCIATIONS ==========
User.hasMany(UserSubscription, { foreignKey: 'user_id', as: 'subscriptions' });
UserSubscription.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

SubscriptionPlan.hasMany(UserSubscription, { foreignKey: 'plan_id', as: 'subscriptions' });
UserSubscription.belongsTo(SubscriptionPlan, { foreignKey: 'plan_id', as: 'plan' });

// ========== FAVORITE ASSOCIATIONS ==========
User.hasMany(Favorite, { foreignKey: 'user_id', as: 'favorites' });
Favorite.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// ========== CONNECTION REQUEST ASSOCIATIONS ==========
OrganizationProfile.hasMany(ConnectionRequest, { foreignKey: 'organization_id', as: 'sentConnectionRequests' });
ConnectionRequest.belongsTo(OrganizationProfile, { foreignKey: 'organization_id', as: 'organization' });

ConsultantProfile.hasMany(ConnectionRequest, { foreignKey: 'consultant_id', as: 'receivedConnectionRequests' });
ConnectionRequest.belongsTo(ConsultantProfile, { foreignKey: 'consultant_id', as: 'consultant' });

module.exports = {
  sequelize,
  User,
  ConsultantProfile,
  OrganizationProfile,
  ConsultingRequest,
  RequestApplication,
  Document,
  SubscriptionPlan,
  UserSubscription,
  Review,
  SearchHistory,
  Favorite,
  ConsultantAvailability,
  CalendarAvailability,
  BlockedDate,
  PlatformAnalytics,
  Notification,
  AdminAction,
  Portfolio,
  TokenBlacklist,
  Message,
  Conversation,
  Contract,
  Invoice,
  TimeLog,
  ProjectMilestone,
  FileUpload,
  Payment,
  ActivityLog,
  Meeting,
  Proposal,
  Dispute,
  EmailTemplate,
  SystemSettings,
  AuditTrail,
  PasswordReset,
  ConnectionRequest,
};
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const OrganizationProfile = sequelize.define(
  'OrganizationProfile',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    company_name: DataTypes.STRING,
    company_size: DataTypes.STRING,
    industry: DataTypes.STRING,
    website_url: DataTypes.STRING,
    logo_url: DataTypes.STRING,
    office_locations: DataTypes.TEXT,
    contact_person: DataTypes.STRING,
    contact_email: DataTypes.STRING,
    phone: DataTypes.STRING,
    preferred_communication: DataTypes.STRING,
    contacts: DataTypes.TEXT, // JSON array of organization contacts
    consulting_type: DataTypes.STRING,
    
    // Step 3a fields
    consulting_types_3a: DataTypes.TEXT, // JSON array of consulting types for step 3a
    budget_currency: DataTypes.STRING, // Currency for budget (CAD, USD, etc.)
    budget_amount: DataTypes.FLOAT, // Budget amount for step 3a
    budget_type: DataTypes.STRING, // Budget type (hourly, fixed, retainer)
    
    // Step 3b fields
    communication_preferences: DataTypes.TEXT, // JSON array of communication preferences
    reporting_frequency: DataTypes.STRING, // Reporting frequency for step 3b
    custom_reporting_schedule: DataTypes.STRING, // Custom reporting schedule if applicable
    nda_required: DataTypes.BOOLEAN, // Whether NDA is required by default
    nda_template: DataTypes.TEXT, // Default NDA template text
    contract_template: DataTypes.TEXT, // Default contract template text
    notification_preferences: DataTypes.TEXT, // JSON object of notification preferences
    engagement_duration: DataTypes.STRING,
    budget_range: DataTypes.STRING,
    work_mode_preferences: DataTypes.STRING,
    work_preferences: DataTypes.TEXT, // JSON array of work preferences
    travel_preferences: DataTypes.TEXT, // JSON array of travel preferences
    payment_preferences: DataTypes.TEXT, // JSON array of payment preferences
    preferences: DataTypes.TEXT, // JSON object of general preferences
    required_expertise_level: DataTypes.STRING,
    description: DataTypes.TEXT,
    
    // Extended job posting fields
    default_requirements: DataTypes.TEXT,
    job_title: DataTypes.STRING,
    job_description: DataTypes.TEXT,
    attachments: DataTypes.TEXT,
    required_skills: DataTypes.TEXT,
    nice_to_have_skills: DataTypes.TEXT,
    project_scope: DataTypes.STRING,
    project_duration: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    time_commitment: DataTypes.STRING,
    budget_min: DataTypes.FLOAT,
    budget_max: DataTypes.FLOAT,
    payment_terms: DataTypes.STRING,
    contract_type: DataTypes.STRING,
    budget_details: DataTypes.TEXT, // JSON object for additional budget details (structure, amount, currency, NDA, etc.)
    
    // Onboarding flow metadata
    review_completed: { type: DataTypes.BOOLEAN, defaultValue: false },
    review_data: DataTypes.TEXT,
    profile_reviewed: { type: DataTypes.BOOLEAN, defaultValue: false },
    verification_status: { type: DataTypes.STRING, defaultValue: 'pending' },
    verification_data: DataTypes.TEXT,
    terms_agreed: { type: DataTypes.BOOLEAN, defaultValue: false },
    privacy_agreed: { type: DataTypes.BOOLEAN, defaultValue: false },
    registration_completed: { type: DataTypes.BOOLEAN, defaultValue: false },
    
    profile_completion_percentage: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'organization_profiles',
    timestamps: false,
  }
);

module.exports = OrganizationProfile;

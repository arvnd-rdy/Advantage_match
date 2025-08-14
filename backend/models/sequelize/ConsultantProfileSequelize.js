const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const ConsultantProfile = sequelize.define(
  'ConsultantProfile',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    
    // Basic profile fields that exist in the actual table
    title: DataTypes.STRING,
    company: DataTypes.STRING,
    bio: DataTypes.TEXT,
    expertise_areas: DataTypes.TEXT,
    experience_years: DataTypes.INTEGER,
    work_experience: DataTypes.TEXT,
    years_experience: DataTypes.INTEGER,  // Added missing years_experience field
    skills: DataTypes.TEXT,  // Added missing skills field for step 5 onboarding
    services: DataTypes.TEXT,  // Added missing services field for step 5 onboarding
    other_service: DataTypes.TEXT,  // Added missing other_service field for step 5 onboarding
    education: DataTypes.TEXT,
    certifications: DataTypes.TEXT,
    languages: DataTypes.STRING,
    hourly_rate: DataTypes.FLOAT,
    availability_status: DataTypes.STRING,
    location: DataTypes.STRING,
    timezone: DataTypes.STRING,
    
    // URL fields
    website_url: DataTypes.STRING,
    linkedin_url: DataTypes.STRING,
    github_url: DataTypes.STRING,
    portfolio_url: DataTypes.STRING,
    
    // Rating and review fields
    verification_status: { type: DataTypes.STRING, defaultValue: 'pending' },
    rating: DataTypes.FLOAT,
    total_reviews: DataTypes.INTEGER,
    total_projects: DataTypes.INTEGER,
    response_time_hours: DataTypes.INTEGER,
    
    // Additional profile fields that exist in table
    licenses: DataTypes.TEXT,
    review_completed: { type: DataTypes.BOOLEAN, defaultValue: false },
    review_data: DataTypes.TEXT,
    verification_data: DataTypes.TEXT,
    terms_agreed: { type: DataTypes.BOOLEAN, defaultValue: false },
    privacy_agreed: { type: DataTypes.BOOLEAN, defaultValue: false },
    registration_completed: { type: DataTypes.BOOLEAN, defaultValue: false },
    
    // Personal details (added later to table)
    first_name: DataTypes.STRING,
    middle_name: DataTypes.STRING,
    last_name: DataTypes.STRING,
    street_address: DataTypes.STRING,
    city: DataTypes.STRING,
    province: DataTypes.STRING,
    postal_code: DataTypes.STRING,
    time_zone: DataTypes.STRING,
    website: DataTypes.STRING,
    avatar: DataTypes.STRING,
    
    // Professional details (Step 4 onboarding fields)
    professional_title: DataTypes.STRING,
    designations: DataTypes.TEXT,  // JSON string containing array of designations
    regNumbers: DataTypes.TEXT,    // JSON string containing array of registration numbers
    
    // Step 8 onboarding fields - Preferences & Pricing
    work_preferences: DataTypes.TEXT,    // JSON string containing work preferences array
    travel_preferences: DataTypes.TEXT,  // JSON string containing travel preferences array
    availability: DataTypes.TEXT,        // JSON string containing availability array
    payment_preferences: DataTypes.TEXT, // JSON string containing payment preferences array
    
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'consultant_profiles',
    timestamps: false,
  }
);

module.exports = ConsultantProfile;

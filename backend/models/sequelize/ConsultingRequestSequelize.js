const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const ConsultingRequest = sequelize.define(
  'ConsultingRequest',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    project_title: DataTypes.STRING,
    consulting_type: DataTypes.STRING,
    description: DataTypes.TEXT,
    expertise_level: DataTypes.STRING,
    duration: DataTypes.STRING,
    budget_type: DataTypes.STRING,
    budget_min: DataTypes.FLOAT,
    budget_max: DataTypes.FLOAT,
    work_modes: DataTypes.STRING,
    location: DataTypes.STRING,
    application_deadline: DataTypes.DATE,
    contact_person: DataTypes.STRING,
    contact_email: DataTypes.STRING,
    contact_phone: DataTypes.STRING,
    communication_method: DataTypes.STRING,
    status: DataTypes.STRING,
    // New fields
    required_expertise: DataTypes.TEXT, // Will store JSON array
    engagement_type: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    currency: DataTypes.STRING,
    nda_required: DataTypes.BOOLEAN,
    payment_terms: DataTypes.STRING,
    additional_terms: DataTypes.TEXT,
    team_environment: DataTypes.STRING,
    attachments: DataTypes.TEXT, // Will store JSON array of file info
    nda_file: DataTypes.TEXT, // Will store JSON object of NDA file info
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'consulting_requests',
    timestamps: false,
  }
);

module.exports = ConsultingRequest;

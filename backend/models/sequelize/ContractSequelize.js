const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Contract = sequelize.define(
  'Contract',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    contract_number: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `CON-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    consulting_request_id: DataTypes.INTEGER,
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    scope_of_work: DataTypes.TEXT,
    deliverables: DataTypes.TEXT,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    duration_months: DataTypes.INTEGER,
    hourly_rate: DataTypes.FLOAT,
    fixed_price: DataTypes.FLOAT,
    total_budget: DataTypes.FLOAT,
    payment_type: { 
      type: DataTypes.ENUM('hourly', 'fixed', 'milestone'), 
      defaultValue: 'hourly' 
    },
    payment_terms: DataTypes.STRING,
    payment_schedule: DataTypes.TEXT, // JSON string
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    status: { 
      type: DataTypes.ENUM('draft', 'sent', 'under_review', 'signed', 'active', 'completed', 'cancelled', 'terminated'), 
      defaultValue: 'draft' 
    },
    contract_terms: DataTypes.TEXT,
    nda_required: { type: DataTypes.BOOLEAN, defaultValue: false },
    nda_terms: DataTypes.TEXT,
    confidentiality_clause: DataTypes.TEXT,
    termination_clause: DataTypes.TEXT,
    ip_ownership: DataTypes.TEXT,
    consultant_signed_at: DataTypes.DATE,
    organization_signed_at: DataTypes.DATE,
    consultant_signature: DataTypes.STRING,
    organization_signature: DataTypes.STRING,
    consultant_ip: DataTypes.STRING,
    organization_ip: DataTypes.STRING,
    contract_file_url: DataTypes.STRING,
    amendments: DataTypes.TEXT, // JSON string for contract amendments
    renewal_terms: DataTypes.TEXT,
    auto_renewal: { type: DataTypes.BOOLEAN, defaultValue: false },
    notice_period_days: { type: DataTypes.INTEGER, defaultValue: 30 },
    performance_metrics: DataTypes.TEXT, // JSON string
    milestone_data: DataTypes.TEXT, // JSON string - RENAMED from 'milestones' to avoid collision
    created_by: DataTypes.INTEGER,
    last_modified_by: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'contracts',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['start_date', 'end_date']
      },
      {
        fields: ['contract_number'],
        unique: true
      }
    ]
  }
);

module.exports = Contract;
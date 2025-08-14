const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Proposal = sequelize.define(
  'Proposal',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    proposal_number: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `PROP-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    consulting_request_id: DataTypes.INTEGER,
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    scope_of_work: DataTypes.TEXT,
    approach_methodology: DataTypes.TEXT,
    deliverables: DataTypes.TEXT,
    timeline: DataTypes.TEXT,
    milestones: DataTypes.TEXT, // JSON array
    estimated_hours: DataTypes.FLOAT,
    hourly_rate: DataTypes.FLOAT,
    fixed_price: DataTypes.FLOAT,
    total_cost: DataTypes.FLOAT,
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    payment_terms: DataTypes.STRING,
    payment_schedule: DataTypes.TEXT, // JSON object
    start_date: DataTypes.DATE,
    estimated_completion: DataTypes.DATE,
    terms_conditions: DataTypes.TEXT,
    assumptions: DataTypes.TEXT,
    exclusions: DataTypes.TEXT,
    risks_mitigation: DataTypes.TEXT,
    experience_relevance: DataTypes.TEXT,
    portfolio_references: DataTypes.TEXT, // JSON array of portfolio IDs
    client_references: DataTypes.TEXT, // JSON array
    attachments: DataTypes.TEXT, // JSON array of file URLs
    status: { 
      type: DataTypes.ENUM('draft', 'sent', 'viewed', 'under_review', 'accepted', 'rejected', 'withdrawn', 'expired'), 
      defaultValue: 'draft' 
    },
    sent_at: DataTypes.DATE,
    viewed_at: DataTypes.DATE,
    responded_at: DataTypes.DATE,
    expires_at: DataTypes.DATE,
    response_notes: DataTypes.TEXT,
    rejection_reason: DataTypes.TEXT,
    negotiation_notes: DataTypes.TEXT,
    revision_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    previous_version_id: DataTypes.INTEGER,
    contract_generated: { type: DataTypes.BOOLEAN, defaultValue: false },
    contract_id: DataTypes.INTEGER,
    follow_up_sent: { type: DataTypes.BOOLEAN, defaultValue: false },
    follow_up_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    last_follow_up: DataTypes.DATE,
    rating: DataTypes.INTEGER, // Organization's rating of the proposal
    feedback: DataTypes.TEXT,
    internal_notes: DataTypes.TEXT,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'proposals',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['consulting_request_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['proposal_number'],
        unique: true
      },
      {
        fields: ['sent_at']
      },
      {
        fields: ['expires_at']
      }
    ]
  }
);

module.exports = Proposal;
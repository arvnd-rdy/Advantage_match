const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Dispute = sequelize.define(
  'Dispute',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    dispute_number: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `DISP-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },
    initiator_id: { type: DataTypes.INTEGER, allowNull: false }, // Who raised the dispute
    respondent_id: { type: DataTypes.INTEGER, allowNull: false }, // Who is being disputed against
    contract_id: DataTypes.INTEGER,
    invoice_id: DataTypes.INTEGER,
    payment_id: DataTypes.INTEGER,
    timelog_id: DataTypes.INTEGER,
    milestone_id: DataTypes.INTEGER,
    dispute_type: { 
      type: DataTypes.ENUM('payment', 'quality', 'scope', 'timeline', 'contract_breach', 'intellectual_property', 'communication', 'other'), 
      allowNull: false 
    },
    category: { 
      type: DataTypes.ENUM('billing', 'deliverables', 'performance', 'professional_conduct', 'technical', 'legal'), 
      allowNull: false 
    },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    amount_disputed: DataTypes.FLOAT,
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    evidence: DataTypes.TEXT, // JSON array of evidence files/documents
    supporting_documents: DataTypes.TEXT, // JSON array of file URLs
    timeline_events: DataTypes.TEXT, // JSON array of relevant events
    desired_resolution: DataTypes.TEXT,
    priority: { 
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), 
      defaultValue: 'medium' 
    },
    status: { 
      type: DataTypes.ENUM('open', 'under_review', 'mediation', 'arbitration', 'resolved', 'closed', 'escalated'), 
      defaultValue: 'open' 
    },
    resolution_type: { 
      type: DataTypes.ENUM('agreement', 'mediation', 'arbitration', 'administrative', 'withdrawn'), 
      allowNull: true 
    },
    initiator_response: DataTypes.TEXT,
    respondent_response: DataTypes.TEXT,
    respondent_responded_at: DataTypes.DATE,
    admin_notes: DataTypes.TEXT,
    resolution_details: DataTypes.TEXT,
    resolution_amount: DataTypes.FLOAT,
    resolution_terms: DataTypes.TEXT,
    mediator_id: DataTypes.INTEGER,
    mediator_assigned_at: DataTypes.DATE,
    mediation_scheduled_at: DataTypes.DATE,
    mediation_completed_at: DataTypes.DATE,
    arbitrator_id: DataTypes.INTEGER,
    arbitration_fee: DataTypes.FLOAT,
    arbitration_decision: DataTypes.TEXT,
    settlement_amount: DataTypes.FLOAT,
    settlement_terms: DataTypes.TEXT,
    communication_log: DataTypes.TEXT, // JSON array of communications
    escalation_level: { type: DataTypes.INTEGER, defaultValue: 1 },
    escalated_to: DataTypes.INTEGER,
    escalated_at: DataTypes.DATE,
    due_date: DataTypes.DATE,
    response_deadline: DataTypes.DATE,
    resolved_at: DataTypes.DATE,
    resolved_by: DataTypes.INTEGER,
    closed_at: DataTypes.DATE,
    closed_by: DataTypes.INTEGER,
    closure_reason: DataTypes.STRING,
    satisfaction_rating_initiator: DataTypes.INTEGER, // 1-5
    satisfaction_rating_respondent: DataTypes.INTEGER, // 1-5
    feedback_initiator: DataTypes.TEXT,
    feedback_respondent: DataTypes.TEXT,
    legal_action_threatened: { type: DataTypes.BOOLEAN, defaultValue: false },
    legal_action_date: DataTypes.DATE,
    legal_counsel_involved: { type: DataTypes.BOOLEAN, defaultValue: false },
    platform_liability: DataTypes.FLOAT,
    refund_issued: { type: DataTypes.BOOLEAN, defaultValue: false },
    refund_amount: DataTypes.FLOAT,
    refund_date: DataTypes.DATE,
    follow_up_required: { type: DataTypes.BOOLEAN, defaultValue: false },
    follow_up_date: DataTypes.DATE,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'disputes',
    timestamps: false,
    indexes: [
      {
        fields: ['initiator_id']
      },
      {
        fields: ['respondent_id']
      },
      {
        fields: ['contract_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['dispute_type']
      },
      {
        fields: ['priority']
      },
      {
        fields: ['dispute_number'],
        unique: true
      },
      {
        fields: ['due_date']
      },
      {
        fields: ['created_at']
      }
    ]
  }
);

module.exports = Dispute;
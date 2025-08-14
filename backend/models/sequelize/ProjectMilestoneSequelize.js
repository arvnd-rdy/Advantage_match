const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const ProjectMilestone = sequelize.define(
  'ProjectMilestone',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    contract_id: { type: DataTypes.INTEGER, allowNull: false },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    milestone_number: DataTypes.INTEGER,
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    deliverables: DataTypes.TEXT,
    acceptance_criteria: DataTypes.TEXT,
    priority: { 
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), 
      defaultValue: 'medium' 
    },
    estimated_hours: DataTypes.FLOAT,
    actual_hours: DataTypes.FLOAT,
    estimated_cost: DataTypes.FLOAT,
    actual_cost: DataTypes.FLOAT,
    payment_amount: DataTypes.FLOAT,
    payment_percentage: DataTypes.FLOAT,
    start_date: DataTypes.DATE,
    due_date: DataTypes.DATE,
    completed_date: DataTypes.DATE,
    approved_date: DataTypes.DATE,
    status: { 
      type: DataTypes.ENUM('not_started', 'in_progress', 'under_review', 'completed', 'approved', 'rejected', 'on_hold', 'cancelled'), 
      defaultValue: 'not_started' 
    },
    progress_percentage: { type: DataTypes.INTEGER, defaultValue: 0 },
    dependencies: DataTypes.TEXT, // JSON array of milestone IDs that must be completed first
    blockers: DataTypes.TEXT, // JSON array of current blockers
    risks: DataTypes.TEXT, // JSON array of identified risks
    attachments: DataTypes.TEXT, // JSON array of file URLs
    deliverable_files: DataTypes.TEXT, // JSON array of deliverable file URLs
    feedback: DataTypes.TEXT,
    approval_notes: DataTypes.TEXT,
    rejection_reason: DataTypes.TEXT,
    quality_score: DataTypes.INTEGER, // 1-10 rating
    client_satisfaction: DataTypes.INTEGER, // 1-5 rating
    is_invoiced: { type: DataTypes.BOOLEAN, defaultValue: false },
    invoice_id: DataTypes.INTEGER,
    payment_status: { 
      type: DataTypes.ENUM('pending', 'paid', 'overdue', 'disputed'), 
      defaultValue: 'pending' 
    },
    revision_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    max_revisions: DataTypes.INTEGER,
    late_delivery: { type: DataTypes.BOOLEAN, defaultValue: false },
    delay_reason: DataTypes.TEXT,
    consultant_notes: DataTypes.TEXT,
    client_notes: DataTypes.TEXT,
    created_by: DataTypes.INTEGER,
    approved_by: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'project_milestones',
    timestamps: false,
    indexes: [
      {
        fields: ['contract_id']
      },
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
        fields: ['due_date']
      },
      {
        fields: ['priority']
      },
      {
        fields: ['milestone_number', 'contract_id']
      },
      {
        fields: ['payment_status']
      }
    ]
  }
);

module.exports = ProjectMilestone;
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const TimeLog = sequelize.define(
  'TimeLog',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    contract_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    invoice_id: DataTypes.INTEGER,
    date: { type: DataTypes.DATEONLY, allowNull: false },
    start_time: DataTypes.TIME,
    end_time: DataTypes.TIME,
    break_duration: { type: DataTypes.INTEGER, defaultValue: 0 }, // minutes
    hours: { type: DataTypes.FLOAT, allowNull: false },
    billable_hours: DataTypes.FLOAT,
    non_billable_hours: DataTypes.FLOAT,
    hourly_rate: DataTypes.FLOAT,
    total_amount: DataTypes.FLOAT,
    task_category: DataTypes.STRING,
    task_description: DataTypes.TEXT,
    work_type: { 
      type: DataTypes.ENUM('development', 'consultation', 'meeting', 'research', 'documentation', 'testing', 'training', 'other'), 
      defaultValue: 'consultation' 
    },
    location: DataTypes.STRING, // 'remote', 'on-site', 'hybrid'
    project_phase: DataTypes.STRING,
    deliverable_reference: DataTypes.STRING,
    tools_used: DataTypes.TEXT, // JSON array of tools/software used
    attachments: DataTypes.TEXT, // JSON array of file URLs
    notes: DataTypes.TEXT,
    is_billable: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_approved: { type: DataTypes.BOOLEAN, defaultValue: false },
    approved_by: DataTypes.INTEGER,
    approved_at: DataTypes.DATE,
    approval_notes: DataTypes.TEXT,
    is_disputed: { type: DataTypes.BOOLEAN, defaultValue: false },
    dispute_reason: DataTypes.TEXT,
    dispute_resolved_at: DataTypes.DATE,
    status: { 
      type: DataTypes.ENUM('draft', 'submitted', 'approved', 'rejected', 'disputed', 'invoiced'), 
      defaultValue: 'draft' 
    },
    submission_date: DataTypes.DATE,
    rejection_reason: DataTypes.TEXT,
    auto_tracked: { type: DataTypes.BOOLEAN, defaultValue: false },
    tracking_source: DataTypes.STRING, // 'manual', 'timer', 'calendar', 'integration'
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    screenshots: DataTypes.TEXT, // JSON array for time tracking screenshots (if enabled)
    activity_level: DataTypes.INTEGER, // 0-100 for productivity tracking
    keyboard_strokes: DataTypes.INTEGER,
    mouse_clicks: DataTypes.INTEGER,
    app_usage: DataTypes.TEXT, // JSON object for application usage tracking
    is_overtime: { type: DataTypes.BOOLEAN, defaultValue: false },
    overtime_rate: DataTypes.FLOAT,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'time_logs',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id']
      },
      {
        fields: ['contract_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['date']
      },
      {
        fields: ['status']
      },
      {
        fields: ['is_approved']
      },
      {
        fields: ['is_billable']
      },
      {
        fields: ['invoice_id']
      },
      {
        fields: ['date', 'consultant_id']
      }
    ]
  }
);

module.exports = TimeLog;
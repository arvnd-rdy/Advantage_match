const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const ActivityLog = sequelize.define(
  'ActivityLog',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: DataTypes.INTEGER,
    actor_id: DataTypes.INTEGER, // Who performed the action (could be different from user_id for admin actions)
    action: { type: DataTypes.STRING, allowNull: false },
    entity_type: DataTypes.STRING, // 'user', 'contract', 'invoice', 'message', etc.
    entity_id: DataTypes.INTEGER,
    target_user_id: DataTypes.INTEGER, // If action affects another user
    description: DataTypes.TEXT,
    changes: DataTypes.TEXT, // JSON object showing what changed (before/after)
    severity: { 
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), 
      defaultValue: 'low' 
    },
    category: { 
      type: DataTypes.ENUM('auth', 'profile', 'contract', 'payment', 'message', 'admin', 'security', 'system'), 
      allowNull: false 
    },
    subcategory: DataTypes.STRING,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    session_id: DataTypes.STRING,
    request_id: DataTypes.STRING,
    method: DataTypes.STRING, // HTTP method if applicable
    endpoint: DataTypes.STRING, // API endpoint if applicable
    status_code: DataTypes.INTEGER,
    response_time: DataTypes.INTEGER, // in milliseconds
    device_type: DataTypes.STRING, // 'desktop', 'mobile', 'tablet'
    browser: DataTypes.STRING,
    os: DataTypes.STRING,
    location: DataTypes.STRING, // City, Country from IP
    is_automated: { type: DataTypes.BOOLEAN, defaultValue: false },
    source: DataTypes.STRING, // 'web', 'mobile', 'api', 'system', 'cron'
    additional_data: DataTypes.TEXT, // JSON object for extra context
    success: { type: DataTypes.BOOLEAN, defaultValue: true },
    error_message: DataTypes.TEXT,
    error_code: DataTypes.STRING,
    stack_trace: DataTypes.TEXT,
    environment: { type: DataTypes.STRING, defaultValue: 'production' },
    version: DataTypes.STRING, // Application version
    correlation_id: DataTypes.STRING, // For tracking related events
    parent_activity_id: DataTypes.INTEGER, // For nested activities
    duration: DataTypes.INTEGER, // Duration in milliseconds for time-based activities
    tags: DataTypes.TEXT, // JSON array of tags for categorization
    is_sensitive: { type: DataTypes.BOOLEAN, defaultValue: false },
    retention_days: DataTypes.INTEGER, // How long to keep this log
    archived: { type: DataTypes.BOOLEAN, defaultValue: false },
    archived_at: DataTypes.DATE,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'activity_logs',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['actor_id']
      },
      {
        fields: ['action']
      },
      {
        fields: ['entity_type', 'entity_id']
      },
      {
        fields: ['category']
      },
      {
        fields: ['severity']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['ip_address']
      },
      {
        fields: ['session_id']
      },
      {
        fields: ['correlation_id']
      },
      {
        fields: ['success']
      },
      {
        fields: ['is_automated']
      },
      {
        fields: ['archived']
      }
    ]
  }
);

module.exports = ActivityLog;
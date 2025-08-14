const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const EmailTemplate = sequelize.define(
  'EmailTemplate',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false, unique: true },
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    category: { 
      type: DataTypes.ENUM('auth', 'onboarding', 'contract', 'payment', 'notification', 'marketing', 'system'), 
      allowNull: false 
    },
    subject: { type: DataTypes.STRING, allowNull: false },
    html_content: { type: DataTypes.TEXT, allowNull: false },
    text_content: DataTypes.TEXT,
    variables: DataTypes.TEXT, // JSON array of available variables
    description: DataTypes.TEXT,
    sender_name: DataTypes.STRING,
    sender_email: DataTypes.STRING,
    reply_to: DataTypes.STRING,
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_system: { type: DataTypes.BOOLEAN, defaultValue: false },
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    parent_template_id: DataTypes.INTEGER,
    language: { type: DataTypes.STRING, defaultValue: 'en' },
    trigger_events: DataTypes.TEXT, // JSON array
    send_conditions: DataTypes.TEXT, // JSON object
    delivery_delay: DataTypes.INTEGER, // minutes
    priority: { 
      type: DataTypes.ENUM('low', 'normal', 'high'), 
      defaultValue: 'normal' 
    },
    tags: DataTypes.TEXT, // JSON array
    usage_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    last_used: DataTypes.DATE,
    created_by: DataTypes.INTEGER,
    updated_by: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'email_templates',
    timestamps: false,
    indexes: [
      {
        fields: ['code'],
        unique: true
      },
      {
        fields: ['category']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['language']
      }
    ]
  }
);

module.exports = EmailTemplate;
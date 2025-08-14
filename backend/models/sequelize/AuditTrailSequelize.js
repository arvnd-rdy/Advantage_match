const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const AuditTrail = sequelize.define(
  'AuditTrail',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: DataTypes.INTEGER,
    entity_type: { type: DataTypes.STRING, allowNull: false },
    entity_id: { type: DataTypes.INTEGER, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    old_values: DataTypes.TEXT, // JSON
    new_values: DataTypes.TEXT, // JSON
    changed_fields: DataTypes.TEXT, // JSON array
    transaction_id: DataTypes.STRING,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    session_id: DataTypes.STRING,
    risk_level: { 
      type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), 
      defaultValue: 'low' 
    },
    compliance_flags: DataTypes.TEXT, // JSON array
    retention_period: { type: DataTypes.INTEGER, defaultValue: 2555 }, // days (7 years)
    is_encrypted: { type: DataTypes.BOOLEAN, defaultValue: false },
    checksum: DataTypes.STRING,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'audit_trails',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['entity_type', 'entity_id']
      },
      {
        fields: ['action']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['transaction_id']
      }
    ]
  }
);

module.exports = AuditTrail;
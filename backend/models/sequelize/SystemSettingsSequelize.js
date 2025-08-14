const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const SystemSettings = sequelize.define(
  'SystemSettings',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    key: { type: DataTypes.STRING, allowNull: false, unique: true },
    value: DataTypes.TEXT,
    data_type: { 
      type: DataTypes.ENUM('string', 'number', 'boolean', 'json', 'array'), 
      defaultValue: 'string' 
    },
    category: { 
      type: DataTypes.ENUM('general', 'payment', 'email', 'security', 'feature', 'integration', 'ui', 'business'), 
      allowNull: false 
    },
    description: DataTypes.TEXT,
    default_value: DataTypes.TEXT,
    is_public: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_required: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_encrypted: { type: DataTypes.BOOLEAN, defaultValue: false },
    validation_rules: DataTypes.TEXT, // JSON object
    possible_values: DataTypes.TEXT, // JSON array for enum-like settings
    environment: { 
      type: DataTypes.ENUM('all', 'development', 'staging', 'production'), 
      defaultValue: 'all' 
    },
    updated_by: DataTypes.INTEGER,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'system_settings',
    timestamps: false,
    indexes: [
      {
        fields: ['key'],
        unique: true
      },
      {
        fields: ['category']
      },
      {
        fields: ['is_public']
      },
      {
        fields: ['environment']
      }
    ]
  }
);

module.exports = SystemSettings;
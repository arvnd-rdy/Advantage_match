const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const TokenBlacklist = sequelize.define(
  'TokenBlacklist',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    token: { type: DataTypes.STRING(500), allowNull: false },
    user_id: DataTypes.INTEGER,
    token_type: { 
      type: DataTypes.STRING, 
      defaultValue: 'access',
      validate: {
        isIn: [['access', 'refresh', 'reset']]
      }
    },
    reason: DataTypes.STRING, // 'logout', 'security', 'expired', etc.
    expires_at: { type: DataTypes.DATE, allowNull: false },
    blacklisted_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'token_blacklists',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['expires_at']
      },
      {
        fields: ['token_type']
      },
      {
        fields: ['blacklisted_at']
      }
    ]
  }
);

module.exports = TokenBlacklist;
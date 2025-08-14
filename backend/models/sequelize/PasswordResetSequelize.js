const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const PasswordReset = sequelize.define(
  'PasswordReset',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    token: { type: DataTypes.STRING, allowNull: false, unique: true },
    email: { type: DataTypes.STRING, allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    used_at: DataTypes.DATE,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    is_used: { type: DataTypes.BOOLEAN, defaultValue: false },
    attempt_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'password_resets',
    timestamps: false,
    indexes: [
      {
        fields: ['token'],
        unique: true
      },
      {
        fields: ['user_id']
      },
      {
        fields: ['email']
      },
      {
        fields: ['expires_at']
      },
      {
        fields: ['is_used']
      }
    ]
  }
);

module.exports = PasswordReset;
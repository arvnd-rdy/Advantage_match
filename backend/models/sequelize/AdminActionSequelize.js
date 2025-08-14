const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const AdminAction = sequelize.define(
  'AdminAction',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    admin_id: { type: DataTypes.INTEGER, allowNull: false },
    action_type: DataTypes.STRING,
    target_user_id: { type: DataTypes.INTEGER },
    target_resource_type: DataTypes.STRING,
    target_resource_id: DataTypes.INTEGER,
    description: DataTypes.STRING,
    performed_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'admin_actions',
    timestamps: false,
  }
);

module.exports = AdminAction;

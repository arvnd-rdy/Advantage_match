const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Notification = sequelize.define(
  'Notification',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    type: DataTypes.STRING,
    title: DataTypes.STRING,
    content: DataTypes.STRING,
    is_read: DataTypes.BOOLEAN,
    action_url: DataTypes.STRING,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    read_at: DataTypes.DATE,
  },
  {
    tableName: 'notifications',
    timestamps: false,
  }
);

module.exports = Notification;

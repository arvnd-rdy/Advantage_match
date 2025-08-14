const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const PlatformAnalytics = sequelize.define(
  'PlatformAnalytics',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    metric_name: DataTypes.STRING,
    metric_value: DataTypes.STRING,
    user_id: { type: DataTypes.INTEGER },
    date_recorded: DataTypes.DATE,
    metadata: DataTypes.TEXT,
  },
  {
    tableName: 'platform_analytics',
    timestamps: false,
  }
);

module.exports = PlatformAnalytics;

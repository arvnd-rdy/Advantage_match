const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const ConsultantAvailability = sequelize.define(
  'ConsultantAvailability',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    day_of_week: DataTypes.INTEGER,
    start_time: DataTypes.STRING,
    end_time: DataTypes.STRING,
    is_available: DataTypes.BOOLEAN,
    timezone: DataTypes.STRING,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'consultant_availability',
    timestamps: false,
  }
);

module.exports = ConsultantAvailability;

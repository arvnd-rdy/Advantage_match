const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const RequestApplication = sequelize.define(
  'RequestApplication',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    consulting_request_id: { type: DataTypes.INTEGER, allowNull: false },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    proposal_text: DataTypes.TEXT,
    proposed_rate: DataTypes.FLOAT,
    estimated_duration: DataTypes.STRING,
    status: DataTypes.STRING,
    submitted_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'request_applications',
    timestamps: false,
  }
);

module.exports = RequestApplication;

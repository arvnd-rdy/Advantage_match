const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const BlockedDate = sequelize.define(
  'BlockedDate',
  {
    id: { 
      type: DataTypes.INTEGER, 
      autoIncrement: true, 
      primaryKey: true 
    },
    consultant_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    start_date: { 
      type: DataTypes.DATEONLY, 
      allowNull: false 
    },
    end_date: { 
      type: DataTypes.DATEONLY, 
      allowNull: false 
    },
    reason: { 
      type: DataTypes.STRING, 
      allowNull: false 
    },
    created_at: { 
      type: DataTypes.DATE, 
      defaultValue: DataTypes.NOW 
    },
    updated_at: { 
      type: DataTypes.DATE, 
      defaultValue: DataTypes.NOW 
    },
  },
  {
    tableName: 'blocked_dates',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id', 'start_date']
      },
      {
        fields: ['consultant_id', 'end_date']
      }
    ]
  }
);

module.exports = BlockedDate;

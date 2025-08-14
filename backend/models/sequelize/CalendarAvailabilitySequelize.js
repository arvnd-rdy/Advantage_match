const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const CalendarAvailability = sequelize.define(
  'CalendarAvailability',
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
    date: { 
      type: DataTypes.DATEONLY, 
      allowNull: false 
    },
    is_available: { 
      type: DataTypes.BOOLEAN, 
      allowNull: false,
      defaultValue: true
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
    tableName: 'calendar_availability',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['consultant_id', 'date']
      }
    ]
  }
);

module.exports = CalendarAvailability;

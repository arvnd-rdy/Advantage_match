const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Connection = sequelize.define(
  'Connection',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sender_id: { type: DataTypes.INTEGER, allowNull: false },
    receiver_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { 
      type: DataTypes.ENUM('pending', 'accepted', 'rejected'), 
      defaultValue: 'pending' 
    },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'connections',
    timestamps: false,
    indexes: [
      {
        fields: ['sender_id', 'receiver_id'],
        unique: true
      },
      {
        fields: ['sender_id']
      },
      {
        fields: ['receiver_id']
      },
      {
        fields: ['status']
      }
    ]
  }
);

module.exports = Connection; 
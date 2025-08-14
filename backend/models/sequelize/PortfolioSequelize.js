const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Portfolio = sequelize.define(
  'Portfolio',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    // Project fields matching frontend Project interface
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    time: {
      type: DataTypes.STRING,
      allowNull: true,
    }, // e.g., "Jan 2023 - Mar 2023"
    location: {
      type: DataTypes.STRING,
      allowNull: true,
    }, // e.g., "New York, Remote"

    // Images stored as JSON string: [{ id, file, url }]
    images: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'portfolios',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Portfolio;

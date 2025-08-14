const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Review = sequelize.define(
  'Review',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    reviewer_id: { type: DataTypes.INTEGER, allowNull: false },
    reviewee_id: { type: DataTypes.INTEGER, allowNull: false },
    request_id: { type: DataTypes.INTEGER },
    rating: DataTypes.INTEGER,
    comment: DataTypes.TEXT,
    is_public: DataTypes.BOOLEAN,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'reviews',
    timestamps: false,
  }
);

module.exports = Review;

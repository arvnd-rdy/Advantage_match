const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const SearchHistory = sequelize.define(
  'SearchHistory',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    search_query: DataTypes.STRING,
    filters: DataTypes.TEXT,
    results_count: DataTypes.INTEGER,
    searched_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'search_history',
    timestamps: false,
  }
);

module.exports = SearchHistory;

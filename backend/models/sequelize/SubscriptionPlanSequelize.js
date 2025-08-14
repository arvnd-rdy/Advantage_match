const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const SubscriptionPlan = sequelize.define(
  'SubscriptionPlan',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: DataTypes.STRING,
    role_type: DataTypes.STRING,
    price_monthly: DataTypes.FLOAT,
    price_yearly: DataTypes.FLOAT,
    features: DataTypes.TEXT,
    max_applications_monthly: DataTypes.INTEGER,
    max_contacts_monthly: DataTypes.INTEGER,
    max_documents: DataTypes.INTEGER,
    is_featured: DataTypes.BOOLEAN,
    is_active: DataTypes.BOOLEAN,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'subscription_plans',
    timestamps: false,
  }
);

module.exports = SubscriptionPlan;

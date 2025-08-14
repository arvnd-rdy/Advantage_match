const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const UserSubscription = sequelize.define(
  'UserSubscription',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    plan_id: { type: DataTypes.STRING, allowNull: false }, // Changed to STRING to match plan names
    stripe_subscription_id: { type: DataTypes.STRING, allowNull: true },
    status: DataTypes.STRING,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    auto_renew: DataTypes.BOOLEAN,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'user_subscriptions',
    timestamps: false,
  }
);

module.exports = UserSubscription;

const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: 'email_unique_idx',
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    user_type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['consultant', 'organization', 'admin']]
      }
    },
    first_name: DataTypes.STRING,
    last_name: DataTypes.STRING,
    phone: DataTypes.STRING,
    profile_picture: DataTypes.STRING,
    status: {
      type: DataTypes.STRING,
      defaultValue: 'active',
    },
    email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    phone_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    last_login: DataTypes.DATE,
    onboarding_completed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    onboarding_step: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    // Virtual field to map user_type to role for compatibility
    role: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.user_type;
      },
      set(value) {
        this.setDataValue('user_type', value);
      }
    }
  },
  {
    tableName: 'users',
    timestamps: false,
  }
);

module.exports = User;

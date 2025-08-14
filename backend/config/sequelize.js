const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_DATABASE,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_SERVER,
    dialect: 'mssql',
    port: process.env.DB_PORT || 1433,
    timezone: '+00:00', // Use UTC timezone to avoid date shifting issues
    dialectOptions: {
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
      },
    },
    logging: false,
    // Disable foreign key constraints during sync
    define: {
      freezeTableName: true,
      timestamps: false
    }
  }
);

module.exports = sequelize;

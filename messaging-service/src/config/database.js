const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_DATABASE || 'insight_advantage',
  process.env.DB_USER || 'sa',
  process.env.DB_PASSWORD || 'YourStrong@Passw0rd',
  {
    host: process.env.DB_SERVER || 'localhost',
    dialect: 'mssql',
    port: process.env.DB_PORT || 1433,
    timezone: '+00:00', // Use UTC timezone to avoid date shifting issues
    dialectOptions: {
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
      },
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    define: {
      freezeTableName: true,
      timestamps: false
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = sequelize;

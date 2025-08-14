const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create database connection
const sequelize = new Sequelize(
  process.env.DB_DATABASE || 'insight_advantage',
  process.env.DB_USER || 'sa',
  process.env.DB_PASSWORD || 'YourStrong@Passw0rd',
  {
    host: process.env.DB_SERVER || 'localhost',
    dialect: 'mssql',
    port: process.env.DB_PORT || 1433,
    timezone: '+00:00',
    dialectOptions: {
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
      },
    },
    logging: false
  }
);

async function checkUsersTable() {
  try {
    console.log('🔍 USERS TABLE STRUCTURE ANALYSIS\n');
    console.log('=' .repeat(60));
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful\n');
    
    // Check users table structure
    console.log('📋 USERS TABLE STRUCTURE:');
    console.log('-'.repeat(40));
    try {
      const columns = await sequelize.query(`
        SELECT 
          COLUMN_NAME,
          DATA_TYPE,
          IS_NULLABLE,
          COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = 'users'
        ORDER BY ORDINAL_POSITION
      `, { type: Sequelize.QueryTypes.SELECT });
      
      console.log('Columns in users table:');
      columns.forEach(col => {
        console.log(`  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} (${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'})`);
      });
      
    } catch (error) {
      console.log('❌ Error getting table structure:', error.message);
    }
    
    // Check existing users
    console.log('\n📊 EXISTING USERS:');
    console.log('-'.repeat(40));
    try {
      const users = await sequelize.query(`
        SELECT id, first_name, last_name, email, user_type, status
        FROM users
        ORDER BY id
      `, { type: Sequelize.QueryTypes.SELECT });
      
      console.log(`Found ${users.length} users:`);
      users.forEach(user => {
        console.log(`  - ID: ${user.id}, Name: ${user.first_name} ${user.last_name}, Email: ${user.email}, Type: ${user.user_type}, Status: ${user.status}`);
      });
      
    } catch (error) {
      console.log('❌ Error querying users:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error in analysis:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkUsersTable(); 
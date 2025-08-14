const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize('insight_advantage', 'sa', 'YourStrong@Passw0rd', {
  host: 'localhost',
  dialect: 'mssql',
  port: 1433,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true
    }
  }
});

async function checkUsersTableStructure() {
  try {
    console.log('🔍 Checking users table structure...\n');
    
    // Get table structure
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

    console.log('📋 USERS TABLE STRUCTURE:');
    console.log('='.repeat(80));
    
    columns.forEach((column, index) => {
      console.log(`${index + 1}. ${column.COLUMN_NAME} (${column.DATA_TYPE}) - ${column.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Check for password-related columns
    const passwordColumns = columns.filter(col => 
      col.COLUMN_NAME.toLowerCase().includes('password')
    );

    console.log('\n🔐 PASSWORD-RELATED COLUMNS:');
    console.log('-'.repeat(50));
    
    if (passwordColumns.length === 0) {
      console.log('❌ No password-related columns found!');
    } else {
      passwordColumns.forEach(col => {
        console.log(`✅ ${col.COLUMN_NAME} (${col.DATA_TYPE})`);
      });
    }

    // Check sample user data
    console.log('\n👤 SAMPLE USER DATA:');
    console.log('-'.repeat(50));
    
    const sampleUsers = await sequelize.query(`
      SELECT TOP 3
        id,
        email,
        password,
        user_type,
        status,
        first_name,
        last_name
      FROM users
      WHERE user_type = 'consultant'
      ORDER BY id DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    sampleUsers.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log(`  ID: ${user.id}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Password: ${user.password ? user.password.substring(0, 20) + '...' : 'NULL'}`);
      console.log(`  User Type: ${user.user_type}`);
      console.log(`  Status: ${user.status}`);
      console.log(`  Name: ${user.first_name} ${user.last_name}`);
    });

    // Check if password_hash column exists
    const hasPasswordHash = columns.some(col => col.COLUMN_NAME === 'password_hash');
    console.log(`\n🔍 Has password_hash column: ${hasPasswordHash ? 'YES' : 'NO'}`);

  } catch (error) {
    console.error('❌ Error checking users table structure:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Run the script
checkUsersTableStructure(); 
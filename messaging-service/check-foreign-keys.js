const { sequelize } = require('./src/models');

async function checkForeignKeys() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Check for foreign key constraints on conversations table
    const [fkResults] = await sequelize.query(`
      SELECT 
        fk.name AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table_name,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS referenced_column_name
      FROM sys.foreign_keys fk
      INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'conversations'
    `);
    
    console.log('Foreign key constraints on conversations table:');
    if (fkResults.length === 0) {
      console.log('✅ No foreign key constraints found on conversations table');
    } else {
      console.table(fkResults);
    }
    
    // Check if users table exists in messaging service database
    const [usersTable] = await sequelize.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'users'
    `);
    
    console.log('\nUsers table in messaging service database:');
    if (usersTable.length === 0) {
      console.log('❌ Users table does NOT exist in messaging service database');
    } else {
      console.log('✅ Users table exists in messaging service database');
    }
    
    // Check if there are any users in the messaging service database
    if (usersTable.length > 0) {
      const [userCount] = await sequelize.query(`
        SELECT COUNT(*) as user_count FROM users
      `);
      console.log(`📊 Number of users in messaging service database: ${userCount[0].user_count}`);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkForeignKeys(); 
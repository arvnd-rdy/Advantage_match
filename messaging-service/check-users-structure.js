const { sequelize } = require('./src/models');

async function checkUsersStructure() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Check the structure of the users table
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'users' 
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('Users table structure:');
    console.table(columns);
    
    // Check what user IDs exist
    const [users] = await sequelize.query(`
      SELECT id, email 
      FROM users 
      ORDER BY id
    `);
    
    console.log('\nUsers in messaging service database:');
    console.table(users);
    
    // Check the specific user IDs that are causing the issue
    const [user1007] = await sequelize.query(`
      SELECT id, email 
      FROM users 
      WHERE id = 1007
    `);
    
    const [user16] = await sequelize.query(`
      SELECT id, email 
      FROM users 
      WHERE id = 16
    `);
    
    console.log('\nChecking specific user IDs from the error:');
    console.log('User ID 1007:', user1007.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');
    console.log('User ID 16:', user16.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkUsersStructure(); 
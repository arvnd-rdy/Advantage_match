const { sequelize } = require('./src/models');

async function checkMessagesTable() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Check messages table structure
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'messages' 
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('📊 Messages table structure:');
    console.table(columns);
    
    // Check foreign key constraints on messages table
    const [fkResults] = await sequelize.query(`
      SELECT 
        fk.name AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table_name,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS referenced_column_name
      FROM sys.foreign_keys fk
      INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'messages'
    `);
    
    console.log('\n🔗 Foreign key constraints on messages table:');
    if (fkResults.length === 0) {
      console.log('✅ No foreign key constraints found on messages table');
    } else {
      console.table(fkResults);
    }
    
    // Check if user 16 exists in users table
    const [user16] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE id = 16
    `);
    
    console.log('\n🔍 User ID 16 in users table:');
    if (user16.length > 0) {
      console.log('✅ User 16 EXISTS in users table:', user16[0]);
    } else {
      console.log('❌ User 16 NOT FOUND in users table');
    }
    
    // Check if user 3022 exists (the actual user ID for consultant profile 16)
    const [user3022] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE id = 3022
    `);
    
    console.log('\n🔍 User ID 3022 in users table:');
    if (user3022.length > 0) {
      console.log('✅ User 3022 EXISTS in users table:', user3022[0]);
    } else {
      console.log('❌ User 3022 NOT FOUND in users table');
    }
    
    // Check what users exist in the users table
    const [users] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      ORDER BY id
    `);
    
    console.log('\n📊 All users in users table:');
    console.table(users);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkMessagesTable(); 
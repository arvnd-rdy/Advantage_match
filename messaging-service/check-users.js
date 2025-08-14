const { sequelize } = require('./src/models');

async function checkUsers() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    // Check what user IDs exist in the messaging service database
    const [users] = await sequelize.query(`
      SELECT id, username, email 
      FROM users 
      ORDER BY id
    `);
    
    console.log('Users in messaging service database:');
    console.table(users);
    
    // Check the specific user IDs that are causing the issue
    const [user1007] = await sequelize.query(`
      SELECT id, username, email 
      FROM users 
      WHERE id = 1007
    `);
    
    const [user16] = await sequelize.query(`
      SELECT id, username, email 
      FROM users 
      WHERE id = 16
    `);
    
    console.log('\nChecking specific user IDs from the error:');
    console.log('User ID 1007:', user1007.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');
    console.log('User ID 16:', user16.length > 0 ? '✅ EXISTS' : '❌ NOT FOUND');
    
    if (user1007.length > 0) {
      console.log('User 1007 details:', user1007[0]);
    }
    if (user16.length > 0) {
      console.log('User 16 details:', user16[0]);
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkUsers(); 
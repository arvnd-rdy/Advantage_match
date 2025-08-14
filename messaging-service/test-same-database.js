const { sequelize } = require('./src/models');

async function testSameDatabase() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Test 1: Check if we can access the main backend's users table
    const [users] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE id IN (16, 1007)
      ORDER BY id
    `);
    
    console.log('\n📊 Users from main backend database:');
    console.table(users);
    
    // Test 2: Check if user 16 exists (the one that was missing)
    const [user16] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE id = 16
    `);
    
    console.log('\n🔍 User ID 16 check:');
    if (user16.length > 0) {
      console.log('✅ User 16 EXISTS:', user16[0]);
    } else {
      console.log('❌ User 16 still NOT FOUND');
    }
    
    // Test 3: Check if user 1007 exists
    const [user1007] = await sequelize.query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE id = 1007
    `);
    
    console.log('\n🔍 User ID 1007 check:');
    if (user1007.length > 0) {
      console.log('✅ User 1007 EXISTS:', user1007[0]);
    } else {
      console.log('❌ User 1007 NOT FOUND');
    }
    
    // Test 4: Try to create a conversation (this should work now)
    console.log('\n🧪 Testing conversation creation...');
    try {
      const [conversation] = await sequelize.query(`
        INSERT INTO conversations (participant_1_id, participant_2_id, type, created_at, updated_at)
        VALUES (16, 1007, 'direct', GETDATE(), GETDATE())
      `);
      console.log('✅ Conversation created successfully!');
      
      // Clean up - delete the test conversation
      await sequelize.query(`
        DELETE FROM conversations 
        WHERE participant_1_id = 16 AND participant_2_id = 1007
      `);
      console.log('🧹 Test conversation cleaned up');
      
    } catch (error) {
      console.log('❌ Conversation creation failed:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

testSameDatabase(); 
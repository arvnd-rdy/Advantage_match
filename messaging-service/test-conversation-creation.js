const { sequelize } = require('./src/models');

async function testConversationCreation() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    console.log('🧪 Testing conversation creation...');
    
    // Try to create a conversation with the same user IDs that were failing
    try {
      const [conversation] = await sequelize.query(`
        INSERT INTO conversations (participant_1_id, participant_2_id, type, created_at, updated_at)
        VALUES (16, 1007, 'direct', GETDATE(), GETDATE())
      `);
      console.log('✅ Conversation created successfully!');
      console.log('📊 Conversation details:', conversation);
      
      // Clean up - delete the test conversation
      await sequelize.query(`
        DELETE FROM conversations 
        WHERE participant_1_id = 16 AND participant_2_id = 1007
      `);
      console.log('🧹 Test conversation cleaned up');
      
    } catch (error) {
      console.log('❌ Conversation creation failed:', error.message);
      console.log('🔍 Error details:', error);
    }
    
    // Now let's check what tables exist and where user 16 might be
    console.log('\n🔍 Checking database tables...');
    const [tables] = await sequelize.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);
    
    console.log('📊 Available tables:');
    console.table(tables);
    
    // Check if user 16 exists in any table
    console.log('\n🔍 Searching for user ID 16 in different tables...');
    
    for (const table of tables) {
      const tableName = table.TABLE_NAME;
      try {
        const [result] = await sequelize.query(`
          SELECT TOP 1 * FROM ${tableName} WHERE id = 16
        `);
        if (result.length > 0) {
          console.log(`✅ Found user 16 in table: ${tableName}`);
          console.log('📊 User data:', result[0]);
        }
      } catch (error) {
        // Table might not have an id column, that's okay
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

testConversationCreation(); 
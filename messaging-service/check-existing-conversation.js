const { sequelize } = require('./src/models');

async function checkExistingConversation() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Check for existing conversation between users 1007 and 3022
    const [conversations] = await sequelize.query(`
      SELECT * FROM conversations 
      WHERE (participant_1_id = 1007 AND participant_2_id = 3022)
         OR (participant_1_id = 3022 AND participant_2_id = 1007)
    `);
    
    console.log('📊 Existing conversations between users 1007 and 3022:');
    if (conversations.length === 0) {
      console.log('✅ No existing conversation found');
    } else {
      console.table(conversations);
      console.log('❌ Conversation already exists - this is causing the unique constraint error');
    }
    
    // Check all conversations to see what's there
    const [allConversations] = await sequelize.query(`
      SELECT participant_1_id, participant_2_id, type, created_at 
      FROM conversations 
      ORDER BY created_at DESC
    `);
    
    console.log('\n📊 All conversations in the database:');
    console.table(allConversations);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkExistingConversation(); 
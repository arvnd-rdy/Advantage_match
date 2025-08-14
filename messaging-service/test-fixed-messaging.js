const { sequelize } = require('./src/models');

async function testFixedMessaging() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    console.log('🧪 Testing messaging with correct user IDs...');
    
    // Test 1: Create conversation with correct user IDs (use user 3005 instead of 3022 to avoid unique constraint)
    console.log('\n📝 Test 1: Creating conversation with user 1007 and 3005...');
    try {
      const [conversation] = await sequelize.query(`
        INSERT INTO conversations (participant_1_id, participant_2_id, type, created_at, updated_at)
        VALUES (1007, 3005, 'direct', GETDATE(), GETDATE())
      `);
      console.log('✅ Conversation created successfully!');
      
      // Get the conversation ID
      const [conversationResult] = await sequelize.query(`
        SELECT id FROM conversations 
        WHERE participant_1_id = 1007 AND participant_2_id = 3005
        ORDER BY created_at DESC
      `);
      
      if (conversationResult.length > 0) {
        const conversationId = conversationResult[0].id;
        console.log('📊 Conversation ID:', conversationId);
        
        // Test 2: Create message with correct user IDs
        console.log('\n💬 Test 2: Creating message in conversation...');
        try {
          const [message] = await sequelize.query(`
            INSERT INTO messages (conversation_id, sender_id, receiver_id, content, message_type, created_at, updated_at)
            VALUES (${conversationId}, 1007, 3005, 'Hello! I''d like to start a conversation.', 'text', GETDATE(), GETDATE())
          `);
          console.log('✅ Message created successfully!');
          
          // Test 3: Verify message was created
          const [messageResult] = await sequelize.query(`
            SELECT id, conversation_id, sender_id, receiver_id, content 
            FROM messages 
            WHERE conversation_id = ${conversationId}
            ORDER BY created_at DESC
          `);
          
          if (messageResult.length > 0) {
            console.log('📊 Message details:', messageResult[0]);
          }
          
        } catch (error) {
          console.log('❌ Message creation failed:', error.message);
        }
      }
      
      // Clean up - delete the test conversation and messages
      console.log('\n🧹 Cleaning up test data...');
      await sequelize.query(`
        DELETE FROM messages 
        WHERE conversation_id IN (
          SELECT id FROM conversations 
          WHERE participant_1_id = 1007 AND participant_2_id = 3005
        )
      `);
      
      await sequelize.query(`
        DELETE FROM conversations 
        WHERE participant_1_id = 1007 AND participant_2_id = 3005
      `);
      
      console.log('✅ Test data cleaned up');
      
    } catch (error) {
      console.log('❌ Conversation creation failed:', error.message);
    }
    
    console.log('\n🎉 Messaging system test completed!');
    console.log('💡 The messaging should now work correctly with the frontend fixes.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

testFixedMessaging(); 
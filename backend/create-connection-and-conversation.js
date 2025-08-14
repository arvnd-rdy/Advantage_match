const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize({
  dialect: 'mssql',
  database: 'insight_advantage',
  username: 'sa',
  password: 'YourStrong@Passw0rd',
  host: 'localhost',
  port: 1433,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true
    }
  },
  logging: false
});

async function createConnectionAndConversation() {
  try {
    console.log('🔗 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    const consultantId = 3022; // Robert Singh
    const organizationProfileId = 1004; // TechCorp Solutions Inc. profile
    const organizationUserId = 1007; // demo demo user

    console.log(`👤 Consultant ID: ${consultantId} (Robert Singh)`);
    console.log(`🏢 Organization Profile ID: ${organizationProfileId} (TechCorp Solutions Inc.)`);
    console.log(`👤 Organization User ID: ${organizationUserId} (demo demo)`);

    // Check if connection request already exists
    console.log('\n📋 Checking existing connection requests...');
    const existingConnection = await sequelize.query(`
      SELECT id, status, created_at
      FROM connection_requests 
      WHERE consultant_id = ? AND organization_id = ?
    `, {
      replacements: [consultantId, organizationProfileId],
      type: Sequelize.QueryTypes.SELECT
    });

    if (existingConnection.length > 0) {
      console.log(`✅ Connection request already exists (ID: ${existingConnection[0].id}, Status: ${existingConnection[0].status})`);
      
      // If not accepted, update it to accepted
      if (existingConnection[0].status !== 'accepted') {
        console.log('🔄 Updating connection request to accepted...');
        await sequelize.query(`
          UPDATE connection_requests 
          SET status = 'accepted', updated_at = GETDATE()
          WHERE id = ?
        `, {
          replacements: [existingConnection[0].id]
        });
        console.log('✅ Connection request updated to accepted');
      }
    } else {
      // Create new connection request
      console.log('📝 Creating new connection request...');
      const connectionResult = await sequelize.query(`
        INSERT INTO connection_requests (
          consultant_id,
          organization_id,
          status,
          message,
          created_at,
          updated_at
        ) VALUES (?, ?, 'accepted', 'Connection established', GETDATE(), GETDATE());
        SELECT SCOPE_IDENTITY() as id;
      `, {
        replacements: [consultantId, organizationProfileId],
        type: Sequelize.QueryTypes.INSERT
      });

      const connectionId = connectionResult[0][0].id;
      console.log(`✅ Created connection request with ID: ${connectionId}`);
    }

    // Check if conversation already exists
    console.log('\n💬 Checking existing conversations...');
    const existingConversation = await sequelize.query(`
      SELECT id, participant_1_id, participant_2_id, type, is_active
      FROM conversations 
      WHERE (participant_1_id = ? AND participant_2_id = ?) 
         OR (participant_1_id = ? AND participant_2_id = ?)
    `, {
      replacements: [consultantId, organizationUserId, organizationUserId, consultantId],
      type: Sequelize.QueryTypes.SELECT
    });

    if (existingConversation.length > 0) {
      console.log(`✅ Conversation already exists (ID: ${existingConversation[0].id})`);
    } else {
      // Create new conversation
      console.log('💬 Creating new conversation...');
      const conversationResult = await sequelize.query(`
        INSERT INTO conversations (
          participant_1_id,
          participant_2_id,
          type,
          is_active,
          created_at,
          updated_at
        ) VALUES (?, ?, 'direct', 1, GETDATE(), GETDATE());
        SELECT SCOPE_IDENTITY() as id;
      `, {
        replacements: [
          Math.min(consultantId, organizationUserId),
          Math.max(consultantId, organizationUserId)
        ],
        type: Sequelize.QueryTypes.INSERT
      });

      const conversationId = conversationResult[0][0].id;
      console.log(`✅ Created conversation with ID: ${conversationId}`);

      // Create some sample messages
      console.log('📝 Creating sample messages...');
      const sampleMessages = [
        {
          sender_id: organizationUserId,
          receiver_id: consultantId,
          content: "Hi Robert! I saw your automotive expertise profile and I'm interested in discussing a project.",
          message_type: 'text'
        },
        {
          sender_id: consultantId,
          receiver_id: organizationUserId,
          content: "Hello! Thank you for reaching out. I'd be happy to discuss the project details.",
          message_type: 'text'
        },
        {
          sender_id: organizationUserId,
          receiver_id: consultantId,
          content: "Great! We're looking for someone with experience in automotive diagnostic systems. Are you available for a call this week?",
          message_type: 'text'
        }
      ];

      for (let i = 0; i < sampleMessages.length; i++) {
        const message = sampleMessages[i];
        const sentAt = new Date();
        sentAt.setMinutes(sentAt.getMinutes() - (sampleMessages.length - i) * 2); // Spread messages over time

        await sequelize.query(`
          INSERT INTO messages (
            sender_id,
            receiver_id,
            conversation_id,
            content,
            message_type,
            is_read,
            sent_at,
            created_at,
            updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, {
          replacements: [
            message.sender_id,
            message.receiver_id,
            conversationId,
            message.content,
            message.message_type,
            i < sampleMessages.length - 1 ? 1 : 0, // Last message is unread
            sentAt,
            sentAt,
            sentAt
          ]
        });

        console.log(`✅ Created message ${i + 1}: "${message.content.substring(0, 50)}..."`);
      }

      // Update conversation with last message info
      await sequelize.query(`
        UPDATE conversations 
        SET 
          last_message_id = (SELECT TOP 1 id FROM messages WHERE conversation_id = ? ORDER BY created_at DESC),
          last_message_at = (SELECT TOP 1 created_at FROM messages WHERE conversation_id = ? ORDER BY created_at DESC),
          last_message_content = (SELECT TOP 1 content FROM messages WHERE conversation_id = ? ORDER BY created_at DESC),
          last_message_sender_id = (SELECT TOP 1 sender_id FROM messages WHERE conversation_id = ? ORDER BY created_at DESC)
        WHERE id = ?
      `, {
        replacements: [conversationId, conversationId, conversationId, conversationId, conversationId]
      });

      console.log('✅ Updated conversation with last message info');
    }

    // Verify the data was created
    console.log('\n🔍 Verifying created data...');
    
    const connections = await sequelize.query(`
      SELECT id, status, created_at
      FROM connection_requests 
      WHERE consultant_id = ? AND organization_id = ?
    `, {
      replacements: [consultantId, organizationProfileId],
      type: Sequelize.QueryTypes.SELECT
    });

    const conversations = await sequelize.query(`
      SELECT id, participant_1_id, participant_2_id, type, is_active
      FROM conversations 
      WHERE (participant_1_id = ? AND participant_2_id = ?) 
         OR (participant_1_id = ? AND participant_2_id = ?)
    `, {
      replacements: [consultantId, organizationUserId, organizationUserId, consultantId],
      type: Sequelize.QueryTypes.SELECT
    });

    const messageCount = conversations.length > 0 ? await sequelize.query(`
      SELECT COUNT(*) as count FROM messages WHERE conversation_id = ?
    `, {
      replacements: [conversations[0].id],
      type: Sequelize.QueryTypes.SELECT
    }) : [{ count: 0 }];

    console.log(`\n🎉 DATA CREATED SUCCESSFULLY!`);
    console.log(`📊 Summary:`);
    console.log(`   - Connection Requests: ${connections.length}`);
    console.log(`   - Conversations: ${conversations.length}`);
    console.log(`   - Messages: ${messageCount[0].count}`);
    console.log(`\n💡 Now you can test the messaging functionality in the frontend!`);
    console.log(`   - Login with: robert.singh@autotech.ca / password123`);
    console.log(`   - Go to Messages → Connections`);
    console.log(`   - Click "Message" on the TechCorp Solutions Inc. connection`);

  } catch (error) {
    console.error('❌ Error creating connection and conversation:', error);
  } finally {
    await sequelize.close();
  }
}

createConnectionAndConversation(); 
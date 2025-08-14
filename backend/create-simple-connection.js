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

async function createSimpleConnection() {
  try {
    console.log('🔗 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    const consultantUserId = 3022; // Robert Singh (user ID)
    const organizationUserId = 1007; // demo demo (user ID)

    console.log(`👤 Consultant User ID: ${consultantUserId} (Robert Singh)`);
    console.log(`🏢 Organization User ID: ${organizationUserId} (demo demo)`);

    // First, let's check if we need to create a consultant profile
    console.log('\n🔍 Checking if consultant profile exists...');
    const consultantProfile = await sequelize.query(`
      SELECT id, user_id, first_name, last_name
      FROM consultant_profiles 
      WHERE user_id = ?
    `, {
      replacements: [consultantUserId],
      type: Sequelize.QueryTypes.SELECT
    });

    let consultantProfileId;
    if (consultantProfile.length > 0) {
      consultantProfileId = consultantProfile[0].id;
      console.log(`✅ Consultant profile exists (ID: ${consultantProfileId})`);
    } else {
      console.log('❌ No consultant profile found for user 3022');
      console.log('💡 We need to create a consultant profile first');
      return;
    }

    // Check if we need to create an organization profile
    console.log('\n🔍 Checking if organization profile exists...');
    const organizationProfile = await sequelize.query(`
      SELECT id, user_id, company_name
      FROM organization_profiles 
      WHERE user_id = ?
    `, {
      replacements: [organizationUserId],
      type: Sequelize.QueryTypes.SELECT
    });

    let organizationProfileId;
    if (organizationProfile.length > 0) {
      organizationProfileId = organizationProfile[0].id;
      console.log(`✅ Organization profile exists (ID: ${organizationProfileId})`);
    } else {
      console.log('❌ No organization profile found for user 1007');
      console.log('💡 We need to create an organization profile first');
      return;
    }

    // Create connection request
    console.log('\n📝 Creating connection request...');
    const connectionResult = await sequelize.query(`
      INSERT INTO connection_requests (
        consultant_id,
        organization_id,
        status,
        message,
        created_at,
        updated_at
      ) VALUES (?, ?, 'accepted', 'Connection established for messaging', GETDATE(), GETDATE());
      SELECT SCOPE_IDENTITY() as id;
    `, {
      replacements: [consultantProfileId, organizationProfileId],
      type: Sequelize.QueryTypes.INSERT
    });

    const connectionId = connectionResult[0][0].id;
    console.log(`✅ Created connection request with ID: ${connectionId}`);

    // Create conversation
    console.log('\n💬 Creating conversation...');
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
        Math.min(consultantUserId, organizationUserId),
        Math.max(consultantUserId, organizationUserId)
      ],
      type: Sequelize.QueryTypes.INSERT
    });

    const conversationId = conversationResult[0][0].id;
    console.log(`✅ Created conversation with ID: ${conversationId}`);

    // Create sample messages
    console.log('\n📝 Creating sample messages...');
    const sampleMessages = [
      {
        sender_id: organizationUserId,
        receiver_id: consultantUserId,
        content: "Hi Robert! I saw your automotive expertise profile and I'm interested in discussing a project.",
        message_type: 'text'
      },
      {
        sender_id: consultantUserId,
        receiver_id: organizationUserId,
        content: "Hello! Thank you for reaching out. I'd be happy to discuss the project details.",
        message_type: 'text'
      },
      {
        sender_id: organizationUserId,
        receiver_id: consultantUserId,
        content: "Great! We're looking for someone with experience in automotive diagnostic systems. Are you available for a call this week?",
        message_type: 'text'
      }
    ];

    for (let i = 0; i < sampleMessages.length; i++) {
      const message = sampleMessages[i];
      const sentAt = new Date();
      sentAt.setMinutes(sentAt.getMinutes() - (sampleMessages.length - i) * 2);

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
          i < sampleMessages.length - 1 ? 1 : 0,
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

    // Verify everything was created
    console.log('\n🔍 Verifying created data...');
    
    const connections = await sequelize.query(`
      SELECT COUNT(*) as count FROM connection_requests WHERE consultant_id = ? AND organization_id = ?
    `, {
      replacements: [consultantProfileId, organizationProfileId],
      type: Sequelize.QueryTypes.SELECT
    });

    const conversations = await sequelize.query(`
      SELECT COUNT(*) as count FROM conversations 
      WHERE (participant_1_id = ? AND participant_2_id = ?) 
         OR (participant_1_id = ? AND participant_2_id = ?)
    `, {
      replacements: [consultantUserId, organizationUserId, organizationUserId, consultantUserId],
      type: Sequelize.QueryTypes.SELECT
    });

    const messageCount = await sequelize.query(`
      SELECT COUNT(*) as count FROM messages WHERE conversation_id = ?
    `, {
      replacements: [conversationId],
      type: Sequelize.QueryTypes.SELECT
    });

    console.log(`\n🎉 DATA CREATED SUCCESSFULLY!`);
    console.log(`📊 Summary:`);
    console.log(`   - Connection Requests: ${connections[0].count}`);
    console.log(`   - Conversations: ${conversations[0].count}`);
    console.log(`   - Messages: ${messageCount[0].count}`);
    console.log(`\n💡 Now you can test the messaging functionality!`);
    console.log(`   - Login with: robert.singh@autotech.ca / password123`);
    console.log(`   - Go to Messages → Connections`);
    console.log(`   - Click "Message" on the demo demo connection`);

  } catch (error) {
    console.error('❌ Error creating simple connection:', error);
  } finally {
    await sequelize.close();
  }
}

createSimpleConnection(); 
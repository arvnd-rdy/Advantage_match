const { Sequelize } = require('sequelize');
const bcrypt = require('bcrypt');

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

async function createTestMessages() {
  try {
    console.log('🔗 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // First, let's check if we have any users to work with
    const users = await sequelize.query(`
      SELECT id, email, first_name, last_name, user_type 
      FROM users 
      WHERE user_type IN ('consultant', 'organization') 
      ORDER BY id
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📋 Found ${users.length} users in the database`);

    if (users.length < 2) {
      console.log('❌ Need at least 2 users (consultant and organization) to create conversations');
      return;
    }

    // Find a consultant and an organization
    const consultant = users.find(u => u.user_type === 'consultant');
    const organization = users.find(u => u.user_type === 'organization');

    if (!consultant || !organization) {
      console.log('❌ Need both consultant and organization users to create conversations');
      console.log('Available users:');
      users.forEach(user => {
        console.log(`  - ${user.first_name} ${user.last_name} (${user.user_type}) - ID: ${user.id}`);
      });
      return;
    }

    console.log(`👤 Using consultant: ${consultant.first_name} ${consultant.last_name} (ID: ${consultant.id})`);
    console.log(`🏢 Using organization: ${organization.first_name} ${organization.last_name} (ID: ${organization.id})`);

    // Check if conversations table exists
    const conversationsExist = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'conversations'
    `, { type: Sequelize.QueryTypes.SELECT });

    if (conversationsExist[0].count === 0) {
      console.log('❌ Conversations table does not exist');
      return;
    }

    // Check if messages table exists
    const messagesExist = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'messages'
    `, { type: Sequelize.QueryTypes.SELECT });

    if (messagesExist[0].count === 0) {
      console.log('❌ Messages table does not exist');
      return;
    }

    // Create a test conversation
    console.log('💬 Creating test conversation...');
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
        Math.min(consultant.id, organization.id),
        Math.max(consultant.id, organization.id)
      ],
      type: Sequelize.QueryTypes.INSERT
    });

    const conversationId = conversationResult[0][0].id;
    console.log(`✅ Created conversation with ID: ${conversationId}`);

    // Create some test messages
    const testMessages = [
      {
        sender_id: organization.id,
        receiver_id: consultant.id,
        content: "Hi! I saw your profile and I'm interested in working with you on a project.",
        message_type: 'text'
      },
      {
        sender_id: consultant.id,
        receiver_id: organization.id,
        content: "Thank you for reaching out! I'd be happy to discuss the project details.",
        message_type: 'text'
      },
      {
        sender_id: organization.id,
        receiver_id: consultant.id,
        content: "Great! We're looking for someone with experience in automotive systems. Are you available for a call this week?",
        message_type: 'text'
      },
      {
        sender_id: consultant.id,
        receiver_id: organization.id,
        content: "Absolutely! I have extensive experience in automotive systems. I'm available Tuesday or Thursday afternoon.",
        message_type: 'text'
      },
      {
        sender_id: organization.id,
        receiver_id: consultant.id,
        content: "Perfect! Let's schedule for Tuesday at 2 PM. I'll send you a calendar invite.",
        message_type: 'text'
      }
    ];

    console.log('📝 Creating test messages...');
    for (let i = 0; i < testMessages.length; i++) {
      const message = testMessages[i];
      const sentAt = new Date();
      sentAt.setMinutes(sentAt.getMinutes() - (testMessages.length - i) * 5); // Spread messages over time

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
          i < testMessages.length - 1 ? 1 : 0, // Last message is unread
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

    // Verify the data was created
    const messageCount = await sequelize.query(`
      SELECT COUNT(*) as count FROM messages WHERE conversation_id = ?
    `, {
      replacements: [conversationId],
      type: Sequelize.QueryTypes.SELECT
    });

    console.log(`\n🎉 TEST DATA CREATED SUCCESSFULLY!`);
    console.log(`📊 Summary:`);
    console.log(`   - Conversation ID: ${conversationId}`);
    console.log(`   - Messages created: ${messageCount[0].count}`);
    console.log(`   - Between: ${consultant.first_name} ${consultant.last_name} (consultant) and ${organization.first_name} ${organization.last_name} (organization)`);
    console.log(`\n💡 Now you can test the messaging functionality in the frontend!`);

  } catch (error) {
    console.error('❌ Error creating test messages:', error);
  } finally {
    await sequelize.close();
  }
}

createTestMessages(); 
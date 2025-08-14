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

async function checkExistingConnections() {
  try {
    console.log('🔗 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // Check ALL connection requests
    console.log('\n📋 Checking ALL connection requests...');
    const allConnectionRequests = await sequelize.query(`
      SELECT 
        cr.id,
        cr.consultant_id,
        cr.organization_id,
        cr.status,
        cr.message,
        cr.created_at,
        cp.first_name as consultant_first_name,
        cp.last_name as consultant_last_name,
        op.company_name as org_company_name
      FROM connection_requests cr
      LEFT JOIN consultant_profiles cp ON cr.consultant_id = cp.id
      LEFT JOIN organization_profiles op ON cr.organization_id = op.id
      ORDER BY cr.created_at DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📊 Found ${allConnectionRequests.length} connection requests:`);
    allConnectionRequests.forEach((conn, index) => {
      console.log(`\n${index + 1}. Connection ID: ${conn.id}`);
      console.log(`   Consultant Profile ID: ${conn.consultant_id} (${conn.consultant_first_name} ${conn.consultant_last_name})`);
      console.log(`   Organization Profile ID: ${conn.organization_id} (${conn.org_company_name})`);
      console.log(`   Status: ${conn.status}`);
      console.log(`   Message: ${conn.message}`);
      console.log(`   Created: ${conn.created_at}`);
    });

    // Check conversations
    console.log('\n💬 Checking ALL conversations...');
    const allConversations = await sequelize.query(`
      SELECT 
        id,
        participant_1_id,
        participant_2_id,
        type,
        is_active,
        created_at
      FROM conversations 
      ORDER BY created_at DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📊 Found ${allConversations.length} conversations:`);
    allConversations.forEach((conv, index) => {
      console.log(`\n${index + 1}. Conversation ID: ${conv.id}`);
      console.log(`   Participant 1: ${conv.participant_1_id}`);
      console.log(`   Participant 2: ${conv.participant_2_id}`);
      console.log(`   Type: ${conv.type}`);
      console.log(`   Active: ${conv.is_active}`);
      console.log(`   Created: ${conv.created_at}`);
    });

    // Check messages
    console.log('\n📝 Checking ALL messages...');
    const allMessages = await sequelize.query(`
      SELECT 
        id,
        sender_id,
        receiver_id,
        conversation_id,
        content,
        message_type,
        is_read,
        created_at
      FROM messages 
      ORDER BY created_at DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📊 Found ${allMessages.length} messages:`);
    allMessages.forEach((msg, index) => {
      console.log(`\n${index + 1}. Message ID: ${msg.id}`);
      console.log(`   Sender: ${msg.sender_id}`);
      console.log(`   Receiver: ${msg.receiver_id}`);
      console.log(`   Conversation: ${msg.conversation_id}`);
      console.log(`   Content: "${msg.content.substring(0, 50)}..."`);
      console.log(`   Type: ${msg.message_type}`);
      console.log(`   Read: ${msg.is_read}`);
      console.log(`   Created: ${msg.created_at}`);
    });

  } catch (error) {
    console.error('❌ Error checking existing connections:', error);
  } finally {
    await sequelize.close();
  }
}

checkExistingConnections(); 
const sql = require('mssql');

const config = {
  database: process.env.DB_DATABASE || 'insight_advantage',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD, // Remove hardcoded password
  server: process.env.DB_SERVER || 'localhost',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || false,
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
  },
};

async function checkConnectionData() {
  try {
    console.log('🔗 Connecting to database...');
    await sql.connect(config);
    console.log('✅ Database connected successfully');

    // Check ALL connection requests
    console.log('\n📋 Checking ALL connection requests...');
    const allConnectionRequests = await sql.query(`
      SELECT 
        cr.id,
        cr.consultant_id,
        cr.organization_id,
        cr.status,
        cr.message,
        cr.created_at,
        u.email as consultant_email,
        u.first_name as consultant_first_name,
        u.last_name as consultant_last_name,
        org.email as org_email,
        org.first_name as org_first_name,
        org.last_name as org_last_name
      FROM connection_requests cr
      INNER JOIN users u ON cr.consultant_id = u.id
      INNER JOIN users org ON cr.organization_id = org.id
      ORDER BY cr.created_at DESC
    `);

    console.log(`📊 Found ${allConnectionRequests.recordset.length} total connection requests:`);
    allConnectionRequests.recordset.forEach((conn, index) => {
      console.log(`\n${index + 1}. Connection ID: ${conn.id}`);
      console.log(`   Consultant: ${conn.consultant_first_name} ${conn.consultant_last_name} (${conn.consultant_email}) - User ID: ${conn.consultant_id}`);
      console.log(`   Organization: ${conn.org_first_name} ${conn.org_last_name} (${conn.org_email}) - User ID: ${conn.organization_id}`);
      console.log(`   Status: ${conn.status}`);
      console.log(`   Message: ${conn.message}`);
      console.log(`   Created: ${conn.created_at}`);
    });

    // Check specifically for consultant 3022
    console.log('\n🔍 Checking specifically for consultant 3022...');
    const consultant3022Connections = allConnectionRequests.recordset.filter(conn => conn.consultant_id === 3022);
    
    if (consultant3022Connections.length > 0) {
      console.log(`✅ Found ${consultant3022Connections.length} connections for consultant 3022:`);
      consultant3022Connections.forEach((conn, index) => {
        console.log(`\n${index + 1}. Connection ID: ${conn.id}`);
        console.log(`   Organization: ${conn.org_first_name} ${conn.org_last_name} (User ID: ${conn.organization_id})`);
        console.log(`   Status: ${conn.status}`);
        console.log(`   Message: ${conn.message}`);
      });
    } else {
      console.log('❌ No connections found for consultant 3022');
    }

    // Check if conversations exist for these connections
    console.log('\n💬 Checking existing conversations...');
    for (const conn of allConnectionRequests.recordset) {
      const conversations = await sql.query(`
        SELECT 
          id,
          participant_1_id,
          participant_2_id,
          type,
          is_active,
          created_at
        FROM conversations 
        WHERE (participant_1_id = ? AND participant_2_id = ?) 
           OR (participant_1_id = ? AND participant_2_id = ?)
      `, [conn.consultant_id, conn.organization_id, conn.organization_id, conn.consultant_id]);

      if (conversations.recordset.length > 0) {
        console.log(`✅ Conversation exists for ${conn.org_first_name} ${conn.org_last_name}:`);
        conversations.recordset.forEach(conv => {
          console.log(`   - Conversation ID: ${conv.id}`);
          console.log(`   - Participants: ${conv.participant_1_id} & ${conv.participant_2_id}`);
          console.log(`   - Type: ${conv.type}`);
          console.log(`   - Active: ${conv.is_active}`);
        });
      } else {
        console.log(`❌ No conversation exists for ${conn.org_first_name} ${conn.org_last_name} (Org User ID: ${conn.organization_id})`);
      }
    }

  } catch (error) {
    console.error('❌ Error checking connection data:', error);
  } finally {
    // No explicit close needed for mssql, connection is managed by the pool
  }
}

checkConnectionData(); 
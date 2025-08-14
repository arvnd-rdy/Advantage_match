const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize('insight_advantage', 'sa', 'YourStrong@Passw0rd', {
  host: 'localhost',
  dialect: 'mssql',
  port: 1433,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true
    }
  }
});

async function getConsultantCredentials() {
  try {
    console.log('🔍 Retrieving consultant user credentials...\n');
    
    // Get all consultant users with their profiles
    const consultants = await sequelize.query(`
      SELECT 
        u.id,
        u.email,
        u.password,
        u.first_name,
        u.last_name,
        u.user_type,
        u.status,
        cp.title,
        cp.company
      FROM users u
      INNER JOIN consultant_profiles cp ON u.id = cp.user_id
      WHERE u.user_type = 'consultant'
      ORDER BY u.created_at DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log('📋 CONSULTANT USER CREDENTIALS:');
    console.log('='.repeat(80));
    
    if (consultants.length === 0) {
      console.log('❌ No consultant users found in the database.');
      return;
    }

    consultants.forEach((consultant, index) => {
      console.log(`\n👤 Consultant ${index + 1}:`);
      console.log(`   Name: ${consultant.first_name} ${consultant.last_name}`);
      console.log(`   Title: ${consultant.title || 'N/A'}`);
      console.log(`   Company: ${consultant.company || 'N/A'}`);
      console.log(`   Email: ${consultant.email}`);
      console.log(`   Password: ${consultant.password}`);
      console.log(`   Status: ${consultant.status}`);
      console.log(`   User ID: ${consultant.id}`);
      console.log('   ' + '-'.repeat(50));
    });

    console.log(`\n✅ Found ${consultants.length} consultant users in total.`);
    console.log('\n💡 LOGIN INSTRUCTIONS:');
    console.log('1. Go to the login page');
    console.log('2. Use any of the email/password combinations above');
    console.log('3. Select "Consultant" as the user type');
    console.log('4. After login, you can view connection requests in the Messages page');

  } catch (error) {
    console.error('❌ Error retrieving consultant credentials:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Run the script
getConsultantCredentials(); 
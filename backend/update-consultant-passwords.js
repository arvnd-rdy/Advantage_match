const { Sequelize } = require('sequelize');
const bcrypt = require('bcrypt');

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

async function updateConsultantPasswords() {
  try {
    console.log('🔐 Updating consultant passwords...\n');
    
    // Simple password for testing
    const newPassword = 'password123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Get all consultant users
    const consultants = await sequelize.query(`
      SELECT 
        u.id,
        u.email,
        u.first_name,
        u.last_name,
        u.user_type,
        u.status
      FROM users u
      INNER JOIN consultant_profiles cp ON u.id = cp.user_id
      WHERE u.user_type = 'consultant'
      ORDER BY u.created_at DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log('📋 UPDATING CONSULTANT PASSWORDS:');
    console.log('='.repeat(80));
    
    if (consultants.length === 0) {
      console.log('❌ No consultant users found in the database.');
      return;
    }

    // Update passwords for all consultant users
    for (const consultant of consultants) {
      await sequelize.query(`
        UPDATE users 
        SET password = ? 
        WHERE id = ?
      `, {
        replacements: [hashedPassword, consultant.id],
        type: Sequelize.QueryTypes.UPDATE
      });
      
      console.log(`✅ Updated password for: ${consultant.first_name} ${consultant.last_name} (${consultant.email})`);
    }

    console.log('\n🎉 PASSWORD UPDATE COMPLETE!');
    console.log('='.repeat(80));
    console.log(`📝 NEW LOGIN CREDENTIALS:`);
    console.log(`   Password for ALL consultants: ${newPassword}`);
    console.log('\n👤 CONSULTANT LOGIN CREDENTIALS:');
    console.log('-'.repeat(50));
    
    consultants.forEach((consultant, index) => {
      console.log(`\n${index + 1}. ${consultant.first_name} ${consultant.last_name}`);
      console.log(`   Email: ${consultant.email}`);
      console.log(`   Password: ${newPassword}`);
      console.log(`   User Type: ${consultant.user_type}`);
      console.log(`   Status: ${consultant.status}`);
    });

    console.log('\n💡 LOGIN INSTRUCTIONS:');
    console.log('1. Go to the login page');
    console.log('2. Use any consultant email above');
    console.log('3. Password: password123');
    console.log('4. Select "Consultant" as the user type');
    console.log('5. After login, go to Messages → Connection Requests');

  } catch (error) {
    console.error('❌ Error updating consultant passwords:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Run the script
updateConsultantPasswords(); 
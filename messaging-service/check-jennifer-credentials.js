const { sequelize } = require('./src/models');

async function checkJenniferCredentials() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Get Jennifer MacDonald's credentials (user ID 3021)
    const [jennifer] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password, user_type, status
      FROM users 
      WHERE id = 3021
    `);
    
    if (jennifer.length > 0) {
      console.log('\n👤 Jennifer MacDonald (User 3021):');
      console.log('   Email:', jennifer[0].email);
      console.log('   Name:', jennifer[0].first_name, jennifer[0].last_name);
      console.log('   Password:', jennifer[0].password);
      console.log('   Status:', jennifer[0].status);
      console.log('   User Type:', jennifer[0].user_type);
    } else {
      console.log('❌ Jennifer MacDonald (User 3021) not found in database');
    }
    
    console.log('\n💡 Note: Passwords are hashed for security');
    console.log('🔑 To login, use the email address shown above');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkJenniferCredentials(); 
const { sequelize } = require('./src/models');

async function checkConsultantCredentials() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Get all consultant users
    const [consultants] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password, user_type, status
      FROM users 
      WHERE user_type = 'consultant' OR id IN (3005, 3006, 3007, 3008, 3009, 3010, 3011, 3012, 3018, 3019, 3020, 3021, 3022)
      ORDER BY id
    `);
    
    console.log('📊 Consultant Credentials:');
    console.table(consultants);
    
    // Get specific consultant details
    console.log('\n🔍 Specific Consultant Details:');
    
    // Check Robert Singh (user 3022)
    const [robert] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password, user_type, status
      FROM users 
      WHERE id = 3022
    `);
    
    if (robert.length > 0) {
      console.log('👤 Robert Singh (User 3022):');
      console.log('   Email:', robert[0].email);
      console.log('   Name:', robert[0].first_name, robert[0].last_name);
      console.log('   Password:', robert[0].password);
      console.log('   Status:', robert[0].status);
    }
    
    // Check Sarah Johnson (user 3005)
    const [sarah] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password, user_type, status
      FROM users 
      WHERE id = 3005
    `);
    
    if (sarah.length > 0) {
      console.log('\n👤 Sarah Johnson (User 3005):');
      console.log('   Email:', sarah[0].email);
      console.log('   Name:', sarah[0].first_name, sarah[0].last_name);
      console.log('   Password:', sarah[0].password);
      console.log('   Status:', sarah[0].status);
    }
    
    // Check Michael Chen (user 3006)
    const [michael] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password, user_type, status
      FROM users 
      WHERE id = 3006
    `);
    
    if (michael.length > 0) {
      console.log('\n👤 Michael Chen (User 3006):');
      console.log('   Email:', michael[0].email);
      console.log('   Name:', michael[0].first_name, michael[0].last_name);
      console.log('   Password:', michael[0].password);
      console.log('   Status:', michael[0].status);
    }
    
    // Check Jennifer MacDonald (user 3021)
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
    }
    
    console.log('\n💡 Note: Passwords are hashed for security');
    console.log('🔑 To login, use the email addresses shown above');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkConsultantCredentials(); 
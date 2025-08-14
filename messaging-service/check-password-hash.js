const bcrypt = require('bcrypt');
const { sequelize } = require('./src/models');

async function checkPasswordHash() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    const testPassword = 'password123';
    console.log('🔍 Testing password:', testPassword);
    
    // Get consultant users with their hashed passwords
    const [consultants] = await sequelize.query(`
      SELECT id, email, first_name, last_name, password
      FROM users 
      WHERE user_type = 'consultant' OR id IN (3005, 3006, 3007, 3008, 3009, 3010, 3011, 3012, 3018, 3019, 3020, 3021, 3022)
      ORDER BY id
    `);
    
    console.log('\n🔐 Password Hash Verification:');
    console.log('='.repeat(80));
    
    for (const consultant of consultants) {
      const isMatch = await bcrypt.compare(testPassword, consultant.password);
      
      console.log(`👤 ${consultant.first_name} ${consultant.last_name} (ID: ${consultant.id})`);
      console.log(`   Email: ${consultant.email}`);
      console.log(`   Hash: ${consultant.password}`);
      console.log(`   Password "${testPassword}" matches: ${isMatch ? '✅ YES' : '❌ NO'}`);
      console.log('-'.repeat(60));
    }
    
    // Test specific users we've been working with
    console.log('\n🎯 Key Users for Testing:');
    console.log('='.repeat(50));
    
    const keyUsers = [
      { id: 1007, name: 'Organization User' },
      { id: 3022, name: 'Robert Singh (Consultant)' },
      { id: 3005, name: 'Sarah Johnson (Consultant)' }
    ];
    
    for (const user of keyUsers) {
      const [userData] = await sequelize.query(`
        SELECT id, email, first_name, last_name, password, user_type
        FROM users 
        WHERE id = ${user.id}
      `);
      
      if (userData.length > 0) {
        const isMatch = await bcrypt.compare(testPassword, userData[0].password);
        console.log(`👤 ${user.name} (ID: ${user.id})`);
        console.log(`   Email: ${userData[0].email}`);
        console.log(`   Type: ${userData[0].user_type}`);
        console.log(`   Password "${testPassword}" matches: ${isMatch ? '✅ YES' : '❌ NO'}`);
        console.log('-'.repeat(40));
      }
    }
    
    console.log('\n💡 If passwords don\'t match, you may need to:');
    console.log('   1. Use a different password');
    console.log('   2. Reset the password in the database');
    console.log('   3. Check if there\'s a different default password');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkPasswordHash(); 
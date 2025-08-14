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

async function testPasswordLogin() {
  try {
    console.log('🧪 Testing password login process...\n');
    
    // Test password
    const testPassword = 'password123';
    
    // Get a consultant user
    const user = await sequelize.query(`
      SELECT TOP 1
        id,
        email,
        password,
        user_type,
        status,
        first_name,
        last_name
      FROM users
      WHERE user_type = 'consultant'
      ORDER BY id DESC
    `, { type: Sequelize.QueryTypes.SELECT });

    if (user.length === 0) {
      console.log('❌ No consultant users found!');
      return;
    }

    const consultant = user[0];
    console.log('👤 TESTING LOGIN FOR:');
    console.log(`   Name: ${consultant.first_name} ${consultant.last_name}`);
    console.log(`   Email: ${consultant.email}`);
    console.log(`   User Type: ${consultant.user_type}`);
    console.log(`   Status: ${consultant.status}`);
    console.log(`   Stored Password Hash: ${consultant.password}`);
    
    console.log('\n🔐 PASSWORD TESTING:');
    console.log('-'.repeat(50));
    
    // Test 1: Hash the test password
    console.log('1. Hashing test password...');
    const hashedTestPassword = await bcrypt.hash(testPassword, 10);
    console.log(`   Test Password: ${testPassword}`);
    console.log(`   Hashed Test Password: ${hashedTestPassword}`);
    
    // Test 2: Compare with stored password
    console.log('\n2. Comparing with stored password...');
    const isValidPassword = await bcrypt.compare(testPassword, consultant.password);
    console.log(`   Password Match: ${isValidPassword ? '✅ YES' : '❌ NO'}`);
    
    // Test 3: Compare with newly hashed password
    console.log('\n3. Comparing with newly hashed password...');
    const isValidNewHash = await bcrypt.compare(testPassword, hashedTestPassword);
    console.log(`   New Hash Match: ${isValidNewHash ? '✅ YES' : '❌ NO'}`);
    
    // Test 4: Check if stored password is valid bcrypt hash
    console.log('\n4. Validating stored password format...');
    const isBcryptHash = consultant.password.startsWith('$2b$') || consultant.password.startsWith('$2a$');
    console.log(`   Is Valid Bcrypt Hash: ${isBcryptHash ? '✅ YES' : '❌ NO'}`);
    
    // Test 5: Try to verify the stored hash
    console.log('\n5. Verifying stored hash...');
    try {
      const verifyResult = await bcrypt.compare('password123', consultant.password);
      console.log(`   Verification Result: ${verifyResult ? '✅ SUCCESS' : '❌ FAILED'}`);
    } catch (error) {
      console.log(`   ❌ Verification Error: ${error.message}`);
    }
    
    // Test 6: Update password with proper hash
    if (!isValidPassword) {
      console.log('\n6. Updating password with proper hash...');
      const newHashedPassword = await bcrypt.hash(testPassword, 10);
      
      await sequelize.query(`
        UPDATE users 
        SET password = ? 
        WHERE id = ?
      `, {
        replacements: [newHashedPassword, consultant.id],
        type: Sequelize.QueryTypes.UPDATE
      });
      
      console.log(`   ✅ Updated password for ${consultant.email}`);
      
      // Test the new password
      const newUser = await sequelize.query(`
        SELECT password FROM users WHERE id = ?
      `, {
        replacements: [consultant.id],
        type: Sequelize.QueryTypes.SELECT
      });
      
      const newPasswordValid = await bcrypt.compare(testPassword, newUser[0].password);
      console.log(`   New Password Valid: ${newPasswordValid ? '✅ YES' : '❌ NO'}`);
    }

    console.log('\n🎯 LOGIN CREDENTIALS:');
    console.log('-'.repeat(50));
    console.log(`Email: ${consultant.email}`);
    console.log(`Password: ${testPassword}`);
    console.log(`User Type: consultant`);

  } catch (error) {
    console.error('❌ Error testing password login:', error.message);
  } finally {
    await sequelize.close();
  }
}

// Run the script
testPasswordLogin(); 
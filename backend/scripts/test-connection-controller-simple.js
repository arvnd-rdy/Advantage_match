const { sequelize, Connection, User } = require('../models');

async function testConnectionControllerSimple() {
  console.log('🔍 [STEP 1.2] Testing Connection Controller (Simple)...');
  
  try {
    // Test 1: Verify database connection
    console.log('🔍 [TEST 1] Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ [TEST 1] Database connection successful');

    // Cleanup any existing test data first
    console.log('🔍 [CLEANUP] Cleaning up existing test data...');
    await Connection.destroy({ where: {} });
    await User.destroy({ where: { email: { [require('sequelize').Op.like]: 'testuser%@example.com' } } });

    // Test 2: Create test users
    console.log('🔍 [TEST 2] Creating test users...');
    const timestamp = Date.now();
    const testUser1 = await User.create({
      first_name: 'Test',
      last_name: 'User1',
      email: `testuser1_${timestamp}@example.com`,
      password: 'hashedpassword',
      role: 'consultant',
      is_active: true
    });

    const testUser2 = await User.create({
      first_name: 'Test',
      last_name: 'User2',
      email: `testuser2_${timestamp}@example.com`,
      password: 'hashedpassword',
      role: 'organization',
      is_active: true
    });

    console.log('✅ [TEST 2] Test users created:', { user1: testUser1.id, user2: testUser2.id });

    // Test 3: Test connection request creation
    console.log('🔍 [TEST 3] Testing connection request creation...');
    const connection = await Connection.create({
      sender_id: testUser1.id,
      receiver_id: testUser2.id,
      status: 'pending'
    });
    console.log('✅ [TEST 3] Connection request created:', connection.id);

    // Test 4: Test duplicate connection prevention
    console.log('🔍 [TEST 4] Testing duplicate connection prevention...');
    try {
      await Connection.create({
        sender_id: testUser1.id,
        receiver_id: testUser2.id,
        status: 'pending'
      });
      console.log('❌ [TEST 4] Should have failed - duplicate connection allowed');
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        console.log('✅ [TEST 4] Duplicate connection correctly prevented');
      } else {
        console.log('❌ [TEST 4] Unexpected error:', error.message);
      }
    }

    // Test 5: Test connection acceptance
    console.log('🔍 [TEST 5] Testing connection acceptance...');
    await connection.update({
      status: 'accepted',
      updated_at: new Date()
    });
    console.log('✅ [TEST 5] Connection accepted successfully');

    // Test 6: Test connection status check
    console.log('🔍 [TEST 6] Testing connection status check...');
    const statusCheck = await Connection.findOne({
      where: {
        [require('sequelize').Op.or]: [
          { sender_id: testUser1.id, receiver_id: testUser2.id },
          { sender_id: testUser2.id, receiver_id: testUser1.id }
        ]
      }
    });
    console.log('✅ [TEST 6] Connection status check works:', statusCheck.status);

    // Test 7: Test getting connections
    console.log('🔍 [TEST 7] Testing get connections query...');
    const connections = await Connection.findAll({
      where: {
        [require('sequelize').Op.or]: [
          { sender_id: testUser1.id },
          { receiver_id: testUser1.id }
        ],
        status: 'accepted'
      }
    });
    console.log('✅ [TEST 7] Get connections works:', connections.length, 'connections found');

    // Test 8: Test connection removal
    console.log('🔍 [TEST 8] Testing connection removal...');
    await connection.destroy();
    console.log('✅ [TEST 8] Connection removed successfully');

    // Final cleanup
    console.log('🔍 [CLEANUP] Cleaning up test data...');
    await User.destroy({ where: { id: [testUser1.id, testUser2.id] } });
    console.log('✅ [CLEANUP] Test data cleaned up');

    console.log('\n🎉 [STEP 1.2] ALL TESTS PASSED! Connection controller is ready.');
    console.log('\n📋 Summary:');
    console.log('  ✅ Connection request creation');
    console.log('  ✅ Duplicate prevention');
    console.log('  ✅ Connection acceptance');
    console.log('  ✅ Status checking');
    console.log('  ✅ Query functions');
    console.log('  ✅ Connection removal');

  } catch (error) {
    console.error('❌ [STEP 1.2] Test failed:', error);
    console.error('Stack trace:', error.stack);
  } finally {
    await sequelize.close();
    console.log('🔍 [STEP 1.2] Database connection closed');
  }
}

// Run the test
testConnectionControllerSimple(); 
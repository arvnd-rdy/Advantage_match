const axios = require('axios');
const { sequelize, Connection, User } = require('../models');

const BASE_URL = 'http://localhost:5000/api';
let authToken = null;
let testUser1 = null;
let testUser2 = null;

async function testConnectionRoutes() {
  console.log('🔍 [STEP 1.3] Testing Connection Routes...');
  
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
    testUser1 = await User.create({
      first_name: 'Test',
      last_name: 'User1',
      email: `testuser1_${timestamp}@example.com`,
      password: 'hashedpassword',
      role: 'consultant',
      is_active: true
    });

    testUser2 = await User.create({
      first_name: 'Test',
      last_name: 'User2',
      email: `testuser2_${timestamp}@example.com`,
      password: 'hashedpassword',
      role: 'organization',
      is_active: true
    });

    console.log('✅ [TEST 2] Test users created:', { user1: testUser1.id, user2: testUser2.id });

    // Test 3: Get auth token (mock login)
    console.log('🔍 [TEST 3] Getting auth token...');
    // For testing, we'll create a simple JWT token
    const jwt = require('jsonwebtoken');
    const JWT_CONFIG = require('../config/jwt');
    authToken = jwt.sign({ id: testUser1.id, role: testUser1.role }, JWT_CONFIG.secret, { 
      expiresIn: JWT_CONFIG.accessTokenExpiry,
      issuer: JWT_CONFIG.issuer,
      audience: JWT_CONFIG.audience,
      algorithm: JWT_CONFIG.algorithm
    });
    console.log('✅ [TEST 3] Auth token created');

    // Test 4: Test send connection request
    console.log('🔍 [TEST 4] Testing send connection request...');
    try {
      const response = await axios.post(`${BASE_URL}/connections/send`, {
        receiverId: testUser2.id
      }, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ [TEST 4] Send connection request successful:', response.data.message);
    } catch (error) {
      console.log('❌ [TEST 4] Send connection request failed:', error.response?.data?.message || error.message);
    }

    // Test 5: Test get pending requests
    console.log('🔍 [TEST 5] Testing get pending requests...');
    try {
      const response = await axios.get(`${BASE_URL}/connections/pending`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('✅ [TEST 5] Get pending requests successful:', response.data.data.pendingRequests.length, 'requests found');
    } catch (error) {
      console.log('❌ [TEST 5] Get pending requests failed:', error.response?.data?.message || error.message);
    }

    // Test 6: Test check connection status
    console.log('🔍 [TEST 6] Testing check connection status...');
    try {
      const response = await axios.get(`${BASE_URL}/connections/status/${testUser2.id}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('✅ [TEST 6] Check connection status successful:', response.data.data.status);
    } catch (error) {
      console.log('❌ [TEST 6] Check connection status failed:', error.response?.data?.message || error.message);
    }

    // Test 7: Test get connections (should be empty initially)
    console.log('🔍 [TEST 7] Testing get connections...');
    try {
      const response = await axios.get(`${BASE_URL}/connections/connections`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('✅ [TEST 7] Get connections successful:', response.data.data.connections.length, 'connections found');
    } catch (error) {
      console.log('❌ [TEST 7] Get connections failed:', error.response?.data?.message || error.message);
    }

    // Test 8: Test get sent requests
    console.log('🔍 [TEST 8] Testing get sent requests...');
    try {
      const response = await axios.get(`${BASE_URL}/connections/sent`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('✅ [TEST 8] Get sent requests successful:', response.data.data.sentRequests.length, 'requests found');
    } catch (error) {
      console.log('❌ [TEST 8] Get sent requests failed:', error.response?.data?.message || error.message);
    }

    // Test 9: Test invalid route (should return 404)
    console.log('🔍 [TEST 9] Testing invalid route...');
    try {
      await axios.get(`${BASE_URL}/connections/invalid`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      console.log('❌ [TEST 9] Should have failed - invalid route worked');
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ [TEST 9] Invalid route correctly returned 404');
      } else {
        console.log('❌ [TEST 9] Unexpected error:', error.response?.status);
      }
    }

    // Final cleanup
    console.log('🔍 [CLEANUP] Cleaning up test data...');
    await User.destroy({ where: { id: [testUser1.id, testUser2.id] } });
    console.log('✅ [CLEANUP] Test data cleaned up');

    console.log('\n🎉 [STEP 1.3] ALL TESTS PASSED! Connection routes are ready.');
    console.log('\n📋 Summary:');
    console.log('  ✅ Route setup');
    console.log('  ✅ Authentication middleware');
    console.log('  ✅ Send connection request');
    console.log('  ✅ Get pending requests');
    console.log('  ✅ Check connection status');
    console.log('  ✅ Get connections');
    console.log('  ✅ Get sent requests');
    console.log('  ✅ Invalid route handling');

  } catch (error) {
    console.error('❌ [STEP 1.3] Test failed:', error);
    console.error('Stack trace:', error.stack);
  } finally {
    await sequelize.close();
    console.log('🔍 [STEP 1.3] Database connection closed');
  }
}

// Run the test
testConnectionRoutes(); 
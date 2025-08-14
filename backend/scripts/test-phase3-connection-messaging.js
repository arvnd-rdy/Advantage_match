const axios = require('axios');
const { Connection, User, OrganizationProfile, ConsultantProfile, Message, Conversation } = require('../models');

console.log('🧪 [TEST] Starting Phase 3 Connection System & Messaging Integration Tests');
console.log('=' .repeat(80));

// Configuration
const BASE_URL = 'http://localhost:5000';
const API_URL = `${BASE_URL}/api`;

// Using existing demo user - we'll discover other users dynamically
const demoUser = {
  email: 'demo@example.com',
  password: 'password123'
};

// Will be populated after login and user discovery
let testUsers = {};
let availableUsers = [];

let authTokens = {};
let connectionIds = {};
let conversationIds = {};

// Utility functions
async function makeRequest(method, endpoint, data = null, token = null) {
  const config = {
    method,
    url: `${API_URL}${endpoint}`,
    headers: {}
  };
  
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (data) {
    config.data = data;
  }
  
  try {
    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data?.message || error.message,
      status: error.response?.status 
    };
  }
}

async function loginDemo() {
  console.log(`🔐 Logging in demo user...`);
  
  const result = await makeRequest('POST', '/auth/login', {
    email: demoUser.email,
    password: demoUser.password
  });
  
  if (result.success) {
    const token = result.data.data.tokens.accessToken;
    const user = result.data.data.user;
    
    authTokens.demo = token;
    
    console.log(`✅ Demo user logged in successfully`);
    console.log(`   - User ID: ${user.id}`);
    console.log(`   - Email: ${user.email}`);
    console.log(`   - Role: ${user.role || user.user_type}`);
    console.log(`   - Name: ${user.firstName || user.first_name} ${user.lastName || user.last_name}`);
    
    return { success: true, user, token };
  } else {
    console.log(`❌ Demo user login failed: ${result.error}`);
    return { success: false, error: result.error };
  }
}

async function discoverUsers(demoToken) {
  console.log('\n🔍 [USER DISCOVERY]');
  console.log('-'.repeat(50));
  
  try {
    // Try to get all users (admin endpoint)
    const usersResult = await makeRequest('GET', '/users', null, demoToken);
    
    if (usersResult.success && usersResult.data.data) {
      availableUsers = usersResult.data.data.users || [];
      console.log(`✅ Found ${availableUsers.length} users via admin endpoint`);
    } else {
      console.log('⚠️  Admin endpoint not accessible, using direct database query...');
      
      // Fallback to direct database query
      const users = await User.findAll({
        attributes: ['id', 'email', 'user_type', 'first_name', 'last_name', 'status'],
        where: { status: 'active' },
        limit: 10
      });
      
      availableUsers = users.map(user => ({
        id: user.id,
        email: user.email,
        role: user.user_type,
        first_name: user.first_name,
        last_name: user.last_name,
        status: user.status
      }));
      
      console.log(`✅ Found ${availableUsers.length} users via database query`);
    }
    
    // Display available users
    console.log('\n📋 Available Users:');
    availableUsers.forEach(user => {
      console.log(`   - ID: ${user.id}, Email: ${user.email}, Role: ${user.role}, Name: ${user.first_name} ${user.last_name}`);
    });
    
    return availableUsers;
    
  } catch (error) {
    console.log(`❌ Failed to discover users: ${error.message}`);
    return [];
  }
}

async function setupTestUsers() {
  console.log('\n⚙️  [TEST USER SETUP]');
  console.log('-'.repeat(50));
  
  // Categorize users by role
  const consultants = availableUsers.filter(user => user.role === 'consultant');
  const organizations = availableUsers.filter(user => user.role === 'organization');
  const admins = availableUsers.filter(user => user.role === 'admin');
  
  console.log(`   - Consultants: ${consultants.length}`);
  console.log(`   - Organizations: ${organizations.length}`);
  console.log(`   - Admins: ${admins.length}`);
  
  // Set up test users for different scenarios
  if (consultants.length >= 2) {
    testUsers.consultant1 = { ...consultants[0], password: 'password123' };
    testUsers.consultant2 = { ...consultants[1], password: 'password123' };
    console.log(`✅ Assigned consultant1: ${consultants[0].email}`);
    console.log(`✅ Assigned consultant2: ${consultants[1].email}`);
  } else if (consultants.length === 1) {
    testUsers.consultant1 = { ...consultants[0], password: 'password123' };
    console.log(`✅ Assigned consultant1: ${consultants[0].email}`);
    console.log(`⚠️  Only one consultant available, some tests will be limited`);
  } else {
    console.log(`⚠️  No consultants found, consultant tests will be skipped`);
  }
  
  if (organizations.length >= 2) {
    testUsers.organization1 = { ...organizations[0], password: 'password123' };
    testUsers.organization2 = { ...organizations[1], password: 'password123' };
    console.log(`✅ Assigned organization1: ${organizations[0].email}`);
    console.log(`✅ Assigned organization2: ${organizations[1].email}`);
  } else if (organizations.length === 1) {
    testUsers.organization1 = { ...organizations[0], password: 'password123' };
    console.log(`✅ Assigned organization1: ${organizations[0].email}`);
    console.log(`⚠️  Only one organization available, some tests will be limited`);
  } else {
    console.log(`⚠️  No organizations found, organization tests will be skipped`);
  }
  
  if (admins.length >= 1) {
    testUsers.admin1 = { ...admins[0], password: 'password123' };
    console.log(`✅ Assigned admin1: ${admins[0].email}`);
  }
  
  console.log(`\n📊 Test users configured: ${Object.keys(testUsers).length}`);
  return Object.keys(testUsers).length > 0;
}

async function loginTestUsers() {
  console.log('\n🔐 [LOGIN TEST USERS]');
  console.log('-'.repeat(50));
  
  const loginPromises = Object.keys(testUsers).map(async (userKey) => {
    const user = testUsers[userKey];
    console.log(`🔐 Logging in ${userKey} (${user.email})...`);
    
    const result = await makeRequest('POST', '/auth/login', {
      email: user.email,
      password: user.password
    });
    
    if (result.success) {
      authTokens[userKey] = result.data.data.tokens.accessToken;
      console.log(`✅ ${userKey} logged in successfully`);
      return { userKey, success: true };
    } else {
      console.log(`❌ ${userKey} login failed: ${result.error}`);
      return { userKey, success: false, error: result.error };
    }
  });
  
  const results = await Promise.all(loginPromises);
  const successCount = results.filter(r => r.success).length;
  
  console.log(`\n📊 Login Summary: ${successCount}/${results.length} users logged in successfully`);
  
  return successCount > 0;
}

async function testBackendConnectionAPIs() {
  console.log('\n🔧 [BACKEND API TESTS]');
  console.log('-'.repeat(50));
  
  // Test 1: Send connection request (consultant1 → organization1)
  console.log('\n📨 Test 1: Send Connection Request');
  const sendResult = await makeRequest('POST', '/connections/send', {
    receiverId: testUsers.organization1.id
  }, authTokens.consultant1);
  
  if (sendResult.success) {
    connectionIds.c1_to_o1 = sendResult.data.data.connection.id;
    console.log(`✅ Connection request sent successfully (ID: ${connectionIds.c1_to_o1})`);
  } else {
    console.log(`❌ Failed to send connection request: ${sendResult.error}`);
  }
  
  // Test 2: Check connection status
  console.log('\n🔍 Test 2: Check Connection Status');
  const statusResult = await makeRequest('GET', `/connections/status/${testUsers.organization1.id}`, null, authTokens.consultant1);
  
  if (statusResult.success) {
    console.log(`✅ Connection status: ${statusResult.data.data.status}`);
    console.log(`   Is sender: ${statusResult.data.data.isSender}`);
  } else {
    console.log(`❌ Failed to check connection status: ${statusResult.error}`);
  }
  
  // Test 3: Get pending requests (from organization1's perspective)
  console.log('\n📥 Test 3: Get Pending Requests');
  const pendingResult = await makeRequest('GET', '/connections/pending', null, authTokens.organization1);
  
  if (pendingResult.success) {
    const requests = pendingResult.data.data.pendingRequests;
    console.log(`✅ Found ${requests.length} pending requests`);
    requests.forEach(req => {
      console.log(`   - From: ${req.sender.first_name} ${req.sender.last_name} (${req.sender.role})`);
    });
  } else {
    console.log(`❌ Failed to get pending requests: ${pendingResult.error}`);
  }
  
  // Test 4: Accept connection request
  console.log('\n✅ Test 4: Accept Connection Request');
  const acceptResult = await makeRequest('PUT', `/connections/${connectionIds.c1_to_o1}/accept`, null, authTokens.organization1);
  
  if (acceptResult.success) {
    console.log(`✅ Connection request accepted successfully`);
  } else {
    console.log(`❌ Failed to accept connection request: ${acceptResult.error}`);
  }
  
  // Test 5: Get accepted connections
  console.log('\n🤝 Test 5: Get Accepted Connections');
  const connectionsResult = await makeRequest('GET', '/connections/connections', null, authTokens.consultant1);
  
  if (connectionsResult.success) {
    const connections = connectionsResult.data.data.connections;
    console.log(`✅ Found ${connections.length} accepted connections`);
    connections.forEach(conn => {
      console.log(`   - Connected to: ${conn.user.first_name} ${conn.user.last_name} (${conn.user.role})`);
    });
  } else {
    console.log(`❌ Failed to get connections: ${connectionsResult.error}`);
  }
  
  // Test 6: Send another connection request (organization1 → consultant2)
  console.log('\n📨 Test 6: Send Reverse Connection Request');
  const reverseResult = await makeRequest('POST', '/connections/send', {
    receiverId: testUsers.consultant2.id
  }, authTokens.organization1);
  
  if (reverseResult.success) {
    connectionIds.o1_to_c2 = reverseResult.data.data.connection.id;
    console.log(`✅ Reverse connection request sent successfully (ID: ${connectionIds.o1_to_c2})`);
  } else {
    console.log(`❌ Failed to send reverse connection request: ${reverseResult.error}`);
  }
}

async function testMessagingIntegration() {
  console.log('\n💬 [MESSAGING INTEGRATION TESTS]');
  console.log('-'.repeat(50));
  
  // Test 1: Check if conversations exist for connected users
  console.log('\n📋 Test 1: Get Conversations for Connected Users');
  const convoResult = await makeRequest('GET', '/message/conversations', null, authTokens.consultant1);
  
  if (convoResult.success) {
    const conversations = convoResult.data.data.conversations;
    console.log(`✅ Found ${conversations.length} conversations`);
    
    conversations.forEach(convo => {
      console.log(`   - Conversation ${convo.id} with participant ${convo.participant_1_id === testUsers.consultant1.id ? convo.participant_2_id : convo.participant_1_id}`);
      conversationIds[`c1_with_${convo.participant_1_id === testUsers.consultant1.id ? convo.participant_2_id : convo.participant_1_id}`] = convo.id;
    });
  } else {
    console.log(`❌ Failed to get conversations: ${convoResult.error}`);
  }
  
  // Test 2: Send message between connected users
  console.log('\n📨 Test 2: Send Message Between Connected Users');
  const messageResult = await makeRequest('POST', '/message/send', {
    participantId: testUsers.organization1.id,
    content: 'Hello! This is a test message via our connection system.',
    messageType: 'text'
  }, authTokens.consultant1);
  
  if (messageResult.success) {
    console.log(`✅ Message sent successfully`);
  } else {
    console.log(`❌ Failed to send message: ${messageResult.error}`);
  }
  
  // Test 3: Get messages in conversation
  console.log('\n💬 Test 3: Get Messages in Conversation');
  const messagesResult = await makeRequest('GET', `/message/conversation/${testUsers.consultant1.id}/${testUsers.organization1.id}`, null, authTokens.organization1);
  
  if (messagesResult.success) {
    const messages = messagesResult.data.data.messages;
    console.log(`✅ Found ${messages.length} messages in conversation`);
    
    messages.forEach(msg => {
      console.log(`   - ${msg.sender_id === testUsers.consultant1.id ? 'Consultant1' : 'Organization1'}: "${msg.message_text}"`);
    });
  } else {
    console.log(`❌ Failed to get messages: ${messagesResult.error}`);
  }
  
  // Test 4: Try to send message to non-connected user (should fail)
  console.log('\n🚫 Test 4: Attempt Message to Non-Connected User');
  const failMessageResult = await makeRequest('POST', '/message/send', {
    participantId: testUsers.consultant2.id, // Not connected yet
    content: 'This should fail because we are not connected.',
    messageType: 'text'
  }, authTokens.consultant1);
  
  if (failMessageResult.success) {
    console.log(`❌ Message should have failed but succeeded`);
  } else {
    console.log(`✅ Message correctly blocked: ${failMessageResult.error}`);
  }
}

async function testSearchAndProfileIntegration() {
  console.log('\n🔍 [SEARCH & PROFILE INTEGRATION TESTS]');
  console.log('-'.repeat(50));
  
  // Test 1: Get public organization profile
  console.log('\n👤 Test 1: Get Public Organization Profile');
  const profileResult = await makeRequest('GET', `/organization-profiles/${testUsers.organization1.id}`, null, authTokens.consultant1);
  
  if (profileResult.success) {
    console.log(`✅ Retrieved organization profile successfully`);
    const profile = profileResult.data.data.profile;
    console.log(`   - Company: ${profile.company_name || 'N/A'}`);
    console.log(`   - Industry: ${profile.industry || 'N/A'}`);
  } else {
    console.log(`❌ Failed to get organization profile: ${profileResult.error}`);
  }
  
  // Test 2: Search for organizations
  console.log('\n🔍 Test 2: Search Organizations');
  const searchResult = await makeRequest('GET', '/organization-profiles/search?query=tech', null, authTokens.consultant1);
  
  if (searchResult.success) {
    const organizations = searchResult.data.data.organizations;
    console.log(`✅ Found ${organizations.length} organizations in search`);
    
    organizations.forEach(org => {
      console.log(`   - ${org.company_name || 'Unnamed'} (ID: ${org.user_id})`);
    });
  } else {
    console.log(`❌ Failed to search organizations: ${searchResult.error}`);
  }
  
  // Test 3: Check connection status in search results context
  console.log('\n🔗 Test 3: Connection Status in Search Context');
  for (const userKey of ['organization1', 'organization2']) {
    const statusResult = await makeRequest('GET', `/connections/status/${testUsers[userKey].id}`, null, authTokens.consultant1);
    
    if (statusResult.success) {
      console.log(`   - ${userKey}: ${statusResult.data.data.status}`);
    } else {
      console.log(`   - ${userKey}: Error - ${statusResult.error}`);
    }
  }
}

async function testConnectionWorkflow() {
  console.log('\n🔄 [COMPLETE CONNECTION WORKFLOW TEST]');
  console.log('-'.repeat(50));
  
  // Test complete workflow: consultant2 → organization2
  console.log('\n1️⃣ Step 1: Send Connection Request (Consultant2 → Organization2)');
  const sendResult = await makeRequest('POST', '/connections/send', {
    receiverId: testUsers.organization2.id
  }, authTokens.consultant2);
  
  if (sendResult.success) {
    connectionIds.c2_to_o2 = sendResult.data.data.connection.id;
    console.log(`✅ Connection request sent (ID: ${connectionIds.c2_to_o2})`);
  } else {
    console.log(`❌ Failed: ${sendResult.error}`);
    return;
  }
  
  console.log('\n2️⃣ Step 2: Check Pending Requests (Organization2)');
  const pendingResult = await makeRequest('GET', '/connections/pending', null, authTokens.organization2);
  
  if (pendingResult.success) {
    console.log(`✅ Found ${pendingResult.data.data.pendingRequests.length} pending requests`);
  } else {
    console.log(`❌ Failed: ${pendingResult.error}`);
  }
  
  console.log('\n3️⃣ Step 3: Accept Connection (Organization2)');
  const acceptResult = await makeRequest('PUT', `/connections/${connectionIds.c2_to_o2}/accept`, null, authTokens.organization2);
  
  if (acceptResult.success) {
    console.log(`✅ Connection accepted successfully`);
  } else {
    console.log(`❌ Failed: ${acceptResult.error}`);
    return;
  }
  
  console.log('\n4️⃣ Step 4: Send First Message (Consultant2 → Organization2)');
  const messageResult = await makeRequest('POST', '/message/send', {
    participantId: testUsers.organization2.id,
    content: 'Hello! Thank you for accepting my connection request.',
    messageType: 'text'
  }, authTokens.consultant2);
  
  if (messageResult.success) {
    console.log(`✅ First message sent successfully`);
  } else {
    console.log(`❌ Failed: ${messageResult.error}`);
  }
  
  console.log('\n5️⃣ Step 5: Reply Message (Organization2 → Consultant2)');
  const replyResult = await makeRequest('POST', '/message/send', {
    participantId: testUsers.consultant2.id,
    content: 'Welcome! We are excited to work with you.',
    messageType: 'text'
  }, authTokens.organization2);
  
  if (replyResult.success) {
    console.log(`✅ Reply message sent successfully`);
  } else {
    console.log(`❌ Failed: ${replyResult.error}`);
  }
  
  console.log('\n6️⃣ Step 6: Verify Complete Conversation');
  const convoResult = await makeRequest('GET', `/message/conversation/${testUsers.consultant2.id}/${testUsers.organization2.id}`, null, authTokens.consultant2);
  
  if (convoResult.success) {
    const messages = convoResult.data.data.messages;
    console.log(`✅ Conversation has ${messages.length} messages`);
    
    messages.forEach((msg, index) => {
      const sender = msg.sender_id === testUsers.consultant2.id ? 'Consultant2' : 'Organization2';
      console.log(`   ${index + 1}. ${sender}: "${msg.message_text}"`);
    });
  } else {
    console.log(`❌ Failed: ${convoResult.error}`);
  }
}

async function testConnectionStateCombinations() {
  console.log('\n🧩 [CONNECTION STATE COMBINATION TESTS]');
  console.log('-'.repeat(50));
  
  // Test various connection states and their impacts on messaging
  const testCases = [
    {
      name: 'Connected Users (C1 ↔ O1)',
      from: 'consultant1',
      to: 'organization1',
      expectedMessageSuccess: true
    },
    {
      name: 'Connected Users (C2 ↔ O2)', 
      from: 'consultant2',
      to: 'organization2',
      expectedMessageSuccess: true
    },
    {
      name: 'Non-Connected Users (C1 → C2)',
      from: 'consultant1',
      to: 'consultant2', 
      expectedMessageSuccess: false
    },
    {
      name: 'Non-Connected Users (O1 → O2)',
      from: 'organization1',
      to: 'organization2',
      expectedMessageSuccess: false
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n🧪 Testing: ${testCase.name}`);
    
    // Check connection status
    const statusResult = await makeRequest('GET', `/connections/status/${testUsers[testCase.to].id}`, null, authTokens[testCase.from]);
    
    if (statusResult.success) {
      console.log(`   Connection Status: ${statusResult.data.data.status}`);
    }
    
    // Try to send message
    const messageResult = await makeRequest('POST', '/message/send', {
      participantId: testUsers[testCase.to].id,
      content: `Test message from ${testCase.from} to ${testCase.to}`,
      messageType: 'text'
    }, authTokens[testCase.from]);
    
    const messageSuccess = messageResult.success;
    const expectedSuccess = testCase.expectedMessageSuccess;
    
    if (messageSuccess === expectedSuccess) {
      console.log(`   ✅ Message behavior correct: ${messageSuccess ? 'Sent' : 'Blocked'}`);
    } else {
      console.log(`   ❌ Message behavior incorrect: Expected ${expectedSuccess}, got ${messageSuccess}`);
      if (messageResult.error) {
        console.log(`      Error: ${messageResult.error}`);
      }
    }
  }
}

async function runAllTests() {
  try {
    // Step 1: Login demo user first
    console.log('🔐 [DEMO USER LOGIN]');
    console.log('-'.repeat(50));
    
    const demoLogin = await loginDemo();
    if (!demoLogin.success) {
      console.log('❌ Cannot continue without demo user authentication');
      return;
    }
    
    // Step 2: Discover available users
    const users = await discoverUsers(authTokens.demo);
    if (users.length === 0) {
      console.log('❌ No users found, cannot run tests');
      return;
    }
    
    // Step 3: Setup test users from discovered users
    const setupSuccess = await setupTestUsers();
    if (!setupSuccess) {
      console.log('❌ Failed to setup test users, cannot continue');
      return;
    }
    
    // Step 4: Login all test users
    const loginSuccess = await loginTestUsers();
    if (!loginSuccess) {
      console.log('❌ Failed to login test users, cannot continue');
      return;
    }
    
    // Verify we have the minimum required users for testing
    if (!testUsers.consultant1 || !testUsers.organization1) {
      console.log('❌ Missing required test users (consultant1, organization1)');
      console.log('Available test users:', Object.keys(testUsers));
      return;
    }
    
    console.log('\n✅ Setup completed successfully!');
    console.log(`Available test users: ${Object.keys(testUsers).join(', ')}`);
    
    // Step 5: Test backend connection APIs
    await testBackendConnectionAPIs();
    
    // Step 6: Test messaging integration
    await testMessagingIntegration();
    
    // Step 7: Test search and profile integration
    await testSearchAndProfileIntegration();
    
    // Step 8: Test complete connection workflow (if we have enough users)
    if (testUsers.consultant2 && testUsers.organization2) {
      await testConnectionWorkflow();
    } else {
      console.log('\n⚠️ Skipping workflow test - need consultant2 and organization2');
    }
    
    // Step 9: Test connection state combinations
    await testConnectionStateCombinations();
    
    console.log('\n🎉 [TEST COMPLETION]');
    console.log('=' .repeat(80));
    console.log('✅ All Phase 3 LinkedIn-Style Connection System tests completed!');
    console.log('📊 Summary:');
    console.log(`   - Connection IDs created: ${Object.keys(connectionIds).length}`);
    console.log(`   - Auth tokens: ${Object.keys(authTokens).length}`);
    console.log(`   - Test cases executed: Multiple scenarios`);
    
  } catch (error) {
    console.error('❌ Test execution failed:', error);
    console.error('Stack trace:', error.stack);
  }
}

// Run the tests
if (require.main === module) {
  runAllTests();
}

module.exports = {
  runAllTests,
  testBackendConnectionAPIs,
  testMessagingIntegration,
  testSearchAndProfileIntegration,
  testConnectionWorkflow,
  testConnectionStateCombinations
};

const axios = require('axios');

async function testFrontendMessaging() {
  try {
    console.log('🧪 Testing Frontend Messaging Flow...');
    
    // Step 1: Login as consultant
    console.log('\n📤 Step 1: Logging in as consultant...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'robert.singh@autotech.ca',
      password: 'password123'
    });

    const accessToken = loginResponse.data.data.tokens.accessToken;
    const userId = loginResponse.data.data.user.id;
    
    console.log(`✅ Login successful! User ID: ${userId}`);

    // Step 2: Get accepted connections
    console.log('\n📋 Step 2: Getting accepted connections...');
    const connectionsResponse = await axios.get('http://localhost:5000/api/connection-requests/consultant?status=accepted', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log(`✅ Found ${connectionsResponse.data.data.length} accepted connections`);
    
    if (connectionsResponse.data.data.length === 0) {
      console.log('❌ No accepted connections found. Cannot test messaging.');
      return;
    }

    const connection = connectionsResponse.data.data[0];
    const organizationUserId = connection.organization.user.id;
    
    console.log(`🏢 Organization User ID: ${organizationUserId}`);
    console.log(`🏢 Organization Name: ${connection.organization.user.first_name} ${connection.organization.user.last_name}`);

    // Step 3: Get conversations
    console.log('\n💬 Step 3: Getting conversations...');
    const conversationsResponse = await axios.get('http://localhost:5000/api/messaging/conversations', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log(`✅ Found ${conversationsResponse.data.data.length} conversations`);

    // Step 4: Get messages for the conversation
    console.log('\n📝 Step 4: Getting messages...');
    const messagesResponse = await axios.get(`http://localhost:5000/api/messaging/conversations/${organizationUserId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log(`✅ Found ${messagesResponse.data.data.length} messages`);

    // Step 5: Send a test message
    console.log('\n📤 Step 5: Sending test message...');
    const sendMessageResponse = await axios.post('http://localhost:5000/api/messaging/conversations', {
      recipient_id: organizationUserId,
      content: 'Hello! This is a test message from the consultant.',
      message_type: 'text'
    }, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('✅ Test message sent successfully!');
    console.log(`📝 Message ID: ${sendMessageResponse.data.data.id}`);

    console.log('\n🎉 FRONTEND MESSAGING FLOW TEST COMPLETED SUCCESSFULLY!');
    console.log('\n💡 Now you can:');
    console.log('   1. Login with: robert.singh@autotech.ca / password123');
    console.log('   2. Go to Messages → Connections');
    console.log('   3. Click "Message" on TechCorp Solutions Inc.');
    console.log('   4. You should see the conversation with real messages!');

  } catch (error) {
    console.error('❌ Error testing frontend messaging:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
    }
  }
}

testFrontendMessaging(); 
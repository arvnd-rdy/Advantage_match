const axios = require('axios');

async function testMessagingAPI() {
  try {
    console.log('🧪 Testing Messaging API...');
    
    // First, get a valid JWT token by logging in
    console.log('📤 Logging in to get JWT token...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'robert.singh@autotech.ca',
      password: 'password123'
    });

    const accessToken = loginResponse.data.data.tokens.accessToken;
    const userId = loginResponse.data.data.user.id;
    
    console.log(`✅ Login successful! User ID: ${userId}`);
    console.log(`🔑 Access Token: ${accessToken.substring(0, 50)}...`);

    // Test getting conversations
    console.log('\n📋 Testing GET /api/messaging/conversations...');
    const conversationsResponse = await axios.get('http://localhost:5000/api/messaging/conversations', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('✅ Conversations retrieved successfully!');
    console.log('📊 Conversations data:', JSON.stringify(conversationsResponse.data, null, 2));

    // If there are conversations, test getting messages for the first one
    if (conversationsResponse.data.data && conversationsResponse.data.data.length > 0) {
      const firstConversation = conversationsResponse.data.data[0];
      const otherUserId = firstConversation.other_user_id;
      
      console.log(`\n💬 Testing GET /api/messaging/conversations/${otherUserId}...`);
      const messagesResponse = await axios.get(`http://localhost:5000/api/messaging/conversations/${otherUserId}`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        params: {
          page: 1,
          limit: 50
        }
      });

      console.log('✅ Messages retrieved successfully!');
      console.log('📊 Messages data:', JSON.stringify(messagesResponse.data, null, 2));

      // Test sending a new message
      console.log(`\n📤 Testing POST /api/messaging/conversations...`);
      const sendMessageResponse = await axios.post('http://localhost:5000/api/messaging/conversations', {
        recipient_id: otherUserId,
        content: 'This is a test message from the API!'
      }, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('✅ Message sent successfully!');
      console.log('📊 Send message response:', JSON.stringify(sendMessageResponse.data, null, 2));
    }

    // Test unread count
    console.log('\n📊 Testing GET /api/messaging/unread-count...');
    const unreadResponse = await axios.get('http://localhost:5000/api/messaging/unread-count', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('✅ Unread count retrieved successfully!');
    console.log('📊 Unread count data:', JSON.stringify(unreadResponse.data, null, 2));

    console.log('\n🎉 ALL MESSAGING API TESTS PASSED!');
    console.log('💡 The messaging system is working correctly!');

  } catch (error) {
    console.error('❌ Error testing messaging API:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testMessagingAPI(); 
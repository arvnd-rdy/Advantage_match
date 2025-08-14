const axios = require('axios');

async function testMessagingServiceDirect() {
  try {
    console.log('🧪 Testing Messaging Service Directly...');
    
    // First, get a valid JWT token by logging in to the main backend
    console.log('📤 Logging in to get JWT token...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'robert.singh@autotech.ca',
      password: 'password123'
    });

    const accessToken = loginResponse.data.data.tokens.accessToken;
    const userId = loginResponse.data.data.user.id;
    
    console.log(`✅ Login successful! User ID: ${userId}`);
    console.log(`🔑 Access Token: ${accessToken.substring(0, 50)}...`);

    // Test messaging service directly with API key and JWT token
    console.log('\n📋 Testing messaging service directly...');
    
    const messagingServiceResponse = await axios.get(`http://localhost:5001/api/messages/conversations/${userId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-api-key': 'messaging-service-api-key-2024',
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Messaging service responded successfully!');
    console.log('📊 Response data:', JSON.stringify(messagingServiceResponse.data, null, 2));

  } catch (error) {
    console.error('❌ Error testing messaging service directly:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
      console.error('Response data:', error.response.data);
    }
  }
}

testMessagingServiceDirect(); 
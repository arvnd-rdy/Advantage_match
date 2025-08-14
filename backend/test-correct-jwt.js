const jwt = require('jsonwebtoken');
const axios = require('axios');

async function testCorrectJWT() {
  try {
    console.log('🧪 Testing with Correct JWT Secret...');
    
    // Create a JWT token with the correct secret that messaging service expects
    const correctSecret = 'your-super-secret-jwt-key-change-this-in-production';
    
    const payload = {
      userId: 3022,
      email: 'robert.singh@autotech.ca',
      role: 'consultant',
      sessionId: 'test-session-id',
      deviceId: 'test-device-id',
      aud: 'api',
      iss: 'consulting-platform'
    };

    const accessToken = jwt.sign(payload, correctSecret, { 
      expiresIn: '24h'
    });

    console.log(`✅ Created JWT token with correct secret`);
    console.log(`🔑 Access Token: ${accessToken.substring(0, 50)}...`);

    // Test the messaging service with the correct token
    console.log('\n🧪 Testing messaging service with correct JWT...');
    
    const messagingServiceResponse = await axios.get(`http://localhost:5001/api/messages/conversations/3022`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-api-key': 'messaging-service-api-key-2024',
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Messaging service responded successfully!');
    console.log('📊 Response data:', JSON.stringify(messagingServiceResponse.data, null, 2));

    // Test getting messages for a specific conversation
    console.log('\n💬 Testing getting messages for conversation...');
    
    const messagesResponse = await axios.get(`http://localhost:5001/api/messages/conversations/3022/1004`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-api-key': 'messaging-service-api-key-2024',
        'Content-Type': 'application/json'
      },
      params: {
        page: 1,
        limit: 50
      }
    });

    console.log('✅ Messages retrieved successfully!');
    console.log('📊 Messages data:', JSON.stringify(messagesResponse.data, null, 2));

  } catch (error) {
    console.error('❌ Error testing with correct JWT:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testCorrectJWT(); 
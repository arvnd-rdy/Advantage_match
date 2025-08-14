const jwt = require('jsonwebtoken');
const axios = require('axios');

async function debugJWT() {
  try {
    console.log('🔍 Debugging JWT Token...');
    
    // First, get a valid JWT token by logging in
    console.log('📤 Logging in to get JWT token...');
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'robert.singh@autotech.ca',
      password: 'password123'
    });

    const accessToken = loginResponse.data.data.tokens.accessToken;
    console.log(`✅ Login successful!`);
    console.log(`🔑 Access Token: ${accessToken.substring(0, 50)}...`);

    // Try to decode the token with different secrets
    const secrets = [
      'your-super-secret-jwt-key-change-in-production',
      'your-super-secret-jwt-key',
      'your-super-secret-jwt-key-change-this-in-production'
    ];

    console.log('\n🔍 Testing JWT token with different secrets:');
    
    for (let i = 0; i < secrets.length; i++) {
      const secret = secrets[i];
      try {
        const decoded = jwt.verify(accessToken, secret);
        console.log(`✅ Secret ${i + 1} ("${secret}"): VALID`);
        console.log(`   Decoded payload:`, JSON.stringify(decoded, null, 2));
      } catch (error) {
        console.log(`❌ Secret ${i + 1} ("${secret}"): INVALID - ${error.message}`);
      }
    }

    // Test the messaging service with the correct secret
    console.log('\n🧪 Testing messaging service with correct secret...');
    
    const messagingServiceResponse = await axios.get(`http://localhost:5001/api/messages/conversations/3022`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'x-api-key': 'messaging-service-api-key-2024',
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Messaging service responded successfully!');
    console.log('📊 Response data:', JSON.stringify(messagingServiceResponse.data, null, 2));

  } catch (error) {
    console.error('❌ Error debugging JWT:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

debugJWT(); 
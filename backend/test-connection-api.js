const axios = require('axios');

async function testConnectionAPI() {
  try {
    console.log('🧪 Testing Connection API...');
    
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

    // Test getting accepted connections
    console.log('\n📋 Testing GET /api/connection-requests/consultant?status=accepted...');
    const connectionsResponse = await axios.get('http://localhost:5000/api/connection-requests/consultant?status=accepted', {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    console.log('✅ Connections retrieved successfully!');
    console.log('📊 Connections data:', JSON.stringify(connectionsResponse.data, null, 2));

    // Check if the organization user ID is included
    if (connectionsResponse.data.data && connectionsResponse.data.data.length > 0) {
      const connection = connectionsResponse.data.data[0];
      console.log('\n🔍 Checking organization user ID...');
      console.log(`Organization Profile ID: ${connection.organization?.id}`);
      console.log(`Organization User ID: ${connection.organization?.user?.id}`);
      console.log(`Organization User Name: ${connection.organization?.user?.first_name} ${connection.organization?.user?.last_name}`);
      
      if (connection.organization?.user?.id) {
        console.log('✅ Organization user ID is included!');
      } else {
        console.log('❌ Organization user ID is missing!');
      }
    }

  } catch (error) {
    console.error('❌ Error testing connection API:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    }
  }
}

testConnectionAPI(); 
const axios = require('axios');

async function testLoginAPI() {
  try {
    console.log('🧪 Testing Login API...\n');
    
    const baseURL = 'http://localhost:5000/api';
    const loginData = {
      email: 'robert.singh@autotech.ca',
      password: 'password123'
    };
    
    console.log('📤 Sending login request...');
    console.log(`URL: ${baseURL}/auth/login`);
    console.log(`Data:`, loginData);
    
    const response = await axios.post(`${baseURL}/auth/login`, loginData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('\n✅ LOGIN SUCCESSFUL!');
    console.log('='.repeat(50));
    console.log('Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(response.data, null, 2));
    
    if (response.data.success) {
      const user = response.data.data.user;
      console.log('\n👤 USER INFO:');
      console.log(`   ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Onboarding Completed: ${user.onboardingCompleted}`);
      
      console.log('\n🔑 TOKEN INFO:');
      console.log(`   Access Token: ${response.data.data.tokens.accessToken.substring(0, 50)}...`);
      console.log(`   Refresh Token: ${response.data.data.tokens.refreshToken.substring(0, 50)}...`);
    }
    
  } catch (error) {
    console.log('\n❌ LOGIN FAILED!');
    console.log('='.repeat(50));
    
    if (error.response) {
      console.log('Response Status:', error.response.status);
      console.log('Response Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.log('No response received. Server might not be running.');
      console.log('Error:', error.message);
    } else {
      console.log('Error:', error.message);
    }
  }
}

// Run the test
testLoginAPI(); 
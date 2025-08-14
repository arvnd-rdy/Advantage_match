const axios = require('axios');
const jwt = require('jsonwebtoken');

// Test configuration
const BACKEND_URL = 'http://localhost:3000'; // Main backend URL
const MESSAGING_SERVICE_URL = 'http://localhost:5001'; // Messaging service URL
const API_KEY = process.env.MESSAGING_SERVICE_API_KEY || 'test-api-key-123';

// Create a test JWT token (you'll need to replace this with a real user token)
const createTestToken = (userId) => {
  return jwt.sign(
    { id: userId, email: 'test@example.com', role: 'consultant' },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '1h' }
  );
};

// Test functions
const testHealthCheck = async () => {
  console.log('\n🔍 Testing Messaging Service Health Check...');
  try {
    const response = await axios.get(`${MESSAGING_SERVICE_URL}/health`);
    console.log('✅ Health check successful:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Health check failed:', error.response?.data || error.message);
    return false;
  }
};

const testDirectMessagingService = async () => {
  console.log('\n🔍 Testing Direct Messaging Service API...');
  try {
    // Test with API key
    const response = await axios.get(`${MESSAGING_SERVICE_URL}/api/messages/conversations/1`, {
      headers: {
        'x-api-key': API_KEY
      }
    });
    console.log('✅ Direct messaging service call successful:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Direct messaging service call failed:', error.response?.data || error.message);
    return false;
  }
};

const testBackendProxy = async () => {
  console.log('\n🔍 Testing Backend Proxy Routes...');
  
  const testToken = createTestToken(1);
  
  try {
    // Test conversations endpoint
    const response = await axios.get(`${BACKEND_URL}/api/messaging/conversations`, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Backend proxy conversations call successful:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Backend proxy call failed:', error.response?.data || error.message);
    return false;
  }
};

const testSendMessage = async () => {
  console.log('\n🔍 Testing Send Message...');
  
  const testToken = createTestToken(1);
  
  try {
    const messageData = {
      recipient_id: 2,
      content: 'Hello! This is a test message from the backend proxy.',
      subject: 'Test Message'
    };
    
    const response = await axios.post(`${BACKEND_URL}/api/messaging/conversations`, messageData, {
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Send message successful:', response.data);
    return true;
  } catch (error) {
    console.log('❌ Send message failed:', error.response?.data || error.message);
    return false;
  }
};

// Main test runner
const runTests = async () => {
  console.log('🚀 Starting Messaging Communication Tests...');
  console.log('=' .repeat(50));
  
  const results = {
    healthCheck: await testHealthCheck(),
    directService: await testDirectMessagingService(),
    backendProxy: await testBackendProxy(),
    sendMessage: await testSendMessage()
  };
  
  console.log('\n📊 Test Results Summary:');
  console.log('=' .repeat(50));
  console.log(`Health Check: ${results.healthCheck ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Direct Service: ${results.directService ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Backend Proxy: ${results.backendProxy ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Send Message: ${results.sendMessage ? '✅ PASS' : '❌ FAIL'}`);
  
  const allPassed = Object.values(results).every(result => result);
  console.log(`\n${allPassed ? '🎉 All tests passed!' : '⚠️  Some tests failed. Check the logs above.'}`);
  
  if (!allPassed) {
    console.log('\n💡 Troubleshooting Tips:');
    console.log('1. Make sure both services are running');
    console.log('2. Check that MESSAGING_SERVICE_API_KEY is set correctly');
    console.log('3. Verify the ports (3000 for backend, 5001 for messaging service)');
    console.log('4. Check that the JWT_SECRET is set in your environment');
  }
};

// Run the tests
runTests().catch(console.error); 
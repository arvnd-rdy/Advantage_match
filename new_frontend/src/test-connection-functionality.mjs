// Test script for connection functionality
// Run with: node test-connection-functionality.mjs

import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3001/api';
const TEST_USER_ID = 1;
const TEST_TARGET_USER_ID = 2;

console.log('🧪 Testing Connection Functionality...\n');

// Test 1: Check connection status
async function testConnectionStatus() {
  console.log('1️⃣ Testing Connection Status Check...');
  try {
    const response = await fetch(`${API_BASE}/connections/status/${TEST_TARGET_USER_ID}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer test-token` // In real app, this would be a valid JWT
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Connection status check successful:', data);
    } else {
      console.log('⚠️ Connection status check failed (expected if not authenticated):', response.status);
    }
  } catch (error) {
    console.log('❌ Connection status check error:', error.message);
  }
}

// Test 2: Send connection request
async function testSendConnectionRequest() {
  console.log('\n2️⃣ Testing Send Connection Request...');
  try {
    const response = await fetch(`${API_BASE}/connections/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer test-token`
      },
      body: JSON.stringify({
        receiverId: TEST_TARGET_USER_ID
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Connection request sent successfully:', data);
    } else {
      console.log('⚠️ Connection request failed (expected if not authenticated):', response.status);
    }
  } catch (error) {
    console.log('❌ Connection request error:', error.message);
  }
}

// Test 3: Get pending connections
async function testGetPendingConnections() {
  console.log('\n3️⃣ Testing Get Pending Connections...');
  try {
    const response = await fetch(`${API_BASE}/connections/pending`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer test-token`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Pending connections retrieved successfully:', data);
    } else {
      console.log('⚠️ Pending connections failed (expected if not authenticated):', response.status);
    }
  } catch (error) {
    console.log('❌ Pending connections error:', error.message);
  }
}

// Test 4: Get accepted connections
async function testGetAcceptedConnections() {
  console.log('\n4️⃣ Testing Get Accepted Connections...');
  try {
    const response = await fetch(`${API_BASE}/connections/connections`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer test-token`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Accepted connections retrieved successfully:', data);
    } else {
      console.log('⚠️ Accepted connections failed (expected if not authenticated):', response.status);
    }
  } catch (error) {
    console.log('❌ Accepted connections error:', error.message);
  }
}

// Test 5: Check if backend is running
async function testBackendHealth() {
  console.log('\n5️⃣ Testing Backend Health...');
  try {
    const response = await fetch(`${API_BASE.replace('/api', '')}/health`);
    if (response.ok) {
      console.log('✅ Backend is running and healthy');
    } else {
      console.log('⚠️ Backend responded but health check failed:', response.status);
    }
  } catch (error) {
    console.log('❌ Backend health check failed - backend may not be running:', error.message);
  }
}

// Run all tests
async function runAllTests() {
  await testBackendHealth();
  await testConnectionStatus();
  await testSendConnectionRequest();
  await testGetPendingConnections();
  await testGetAcceptedConnections();
  
  console.log('\n🎯 Test Summary:');
  console.log('• Backend health: Check if backend is running');
  console.log('• Connection status: Test connection status checking');
  console.log('• Send request: Test sending connection requests');
  console.log('• Pending connections: Test retrieving pending requests');
  console.log('• Accepted connections: Test retrieving accepted connections');
  console.log('\n📝 Note: Some tests may fail if not authenticated - this is expected');
  console.log('📝 To test with authentication, you need to be logged in to the frontend');
}

runAllTests().catch(console.error); 
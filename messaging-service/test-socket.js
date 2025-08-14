const io = require('socket.io-client');
const jwt = require('jsonwebtoken');

// Test configuration
const SOCKET_URL = 'http://localhost:5001';
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret';

// Generate test tokens
const generateTestToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1h' });
};

// Test users
const user1 = { id: 1, token: generateTestToken(1) };
const user2 = { id: 2, token: generateTestToken(2) };

console.log('🧪 Testing Socket.io Enhancements...\n');

// Test User 1 connection
const socket1 = io(SOCKET_URL, {
  auth: { token: user1.token }
});

socket1.on('connect', () => {
  console.log('✅ User 1 connected successfully');
  
  // Join conversation room
  socket1.emit('join_conversation', { otherUserId: user2.id });
  console.log('📝 User 1 joined conversation room');
  
  // Test typing indicator
  setTimeout(() => {
    socket1.emit('typing', { otherUserId: user2.id });
    console.log('⌨️  User 1 started typing');
  }, 1000);
  
  // Stop typing after 3 seconds
  setTimeout(() => {
    socket1.emit('stop_typing', { otherUserId: user2.id });
    console.log('⏹️  User 1 stopped typing');
  }, 4000);
});

socket1.on('user_online', (data) => {
  console.log('🟢 User online event received:', data);
});

socket1.on('user_offline', (data) => {
  console.log('🔴 User offline event received:', data);
});

socket1.on('user_typing', (data) => {
  console.log('⌨️  User typing event received:', data);
});

socket1.on('user_stopped_typing', (data) => {
  console.log('⏹️  User stopped typing event received:', data);
});

socket1.on('new_message', (data) => {
  console.log('💬 New message event received:', data);
});

socket1.on('message_read_receipt', (data) => {
  console.log('✅ Message read receipt received:', data);
});

socket1.on('initial_online_users', (data) => {
  console.log('👥 Initial online users received:', data);
});

socket1.on('disconnect', () => {
  console.log('❌ User 1 disconnected');
});

socket1.on('connect_error', (error) => {
  console.error('❌ User 1 connection error:', error.message);
});

// Test User 2 connection (after a delay)
setTimeout(() => {
  const socket2 = io(SOCKET_URL, {
    auth: { token: user2.token }
  });

  socket2.on('connect', () => {
    console.log('✅ User 2 connected successfully');
    
    // Join conversation room
    socket2.emit('join_conversation', { otherUserId: user1.id });
    console.log('📝 User 2 joined conversation room');
  });

  socket2.on('user_online', (data) => {
    console.log('🟢 User online event received:', data);
  });

  socket2.on('user_typing', (data) => {
    console.log('⌨️  User typing event received:', data);
  });

  socket2.on('user_stopped_typing', (data) => {
    console.log('⏹️  User stopped typing event received:', data);
  });

  socket2.on('connect_error', (error) => {
    console.error('❌ User 2 connection error:', error.message);
  });

  // Disconnect after 10 seconds
  setTimeout(() => {
    console.log('🔄 Disconnecting test users...');
    socket1.disconnect();
    socket2.disconnect();
    process.exit(0);
  }, 10000);

}, 2000);

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Test interrupted');
  process.exit(0);
}); 
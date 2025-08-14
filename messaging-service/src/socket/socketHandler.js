const jwt = require('jsonwebtoken');

const initializeSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error'));
    }
    
    // Use the same JWT secret as main backend
    const secret = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
    jwt.verify(token, secret, (err, user) => {
      if (err) {
        return next(new Error('Authentication error'));
      }
      socket.user = user;
      socket.userId = user.userId; // Make sure to use the same user ID field
      next();
    });
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.userId} connected`);
    
    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    
    // Handle joining conversation rooms
    socket.on('join_conversation', (data) => {
      const { otherUserId } = data;
      const conversationRoom = `conversation_${Math.min(socket.userId, otherUserId)}_${Math.max(socket.userId, otherUserId)}`;
      socket.join(conversationRoom);
      console.log(`User ${socket.userId} joined conversation room: ${conversationRoom}`);
    });
    
    // Handle leaving conversation rooms
    socket.on('leave_conversation', (data) => {
      const { otherUserId } = data;
      const conversationRoom = `conversation_${Math.min(socket.userId, otherUserId)}_${Math.max(socket.userId, otherUserId)}`;
      socket.leave(conversationRoom);
      console.log(`User ${socket.userId} left conversation room: ${conversationRoom}`);
    });
    
    // Handle typing indicators
    socket.on('typing', (data) => {
      const { otherUserId } = data;
      const conversationRoom = `conversation_${Math.min(socket.userId, otherUserId)}_${Math.max(socket.userId, otherUserId)}`;
      socket.to(conversationRoom).emit('user_typing', {
        userId: socket.userId,
        isTyping: true
      });
    });
    
    socket.on('stop_typing', (data) => {
      const { otherUserId } = data;
      const conversationRoom = `conversation_${Math.min(socket.userId, otherUserId)}_${Math.max(socket.userId, otherUserId)}`;
      socket.to(conversationRoom).emit('user_typing', {
        userId: socket.userId,
        isTyping: false
      });
    });
    
    // Handle message read receipts
    socket.on('message_read', (data) => {
      const { messageId, senderId } = data;
      socket.to(`user_${senderId}`).emit('message_read_receipt', {
        messageId,
        readBy: socket.userId,
        readAt: new Date()
      });
    });
    
    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });
};

module.exports = {
  initializeSocket
};

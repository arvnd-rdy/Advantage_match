const express = require('express');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const messageRoutes = require('./routes/messageRoutes');
const { initializeSocket } = require('./socket/socketHandler');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const apiKeyAuth = require('./middleware/apiKeyAuth');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "http://localhost:8080",
      "http://localhost:8081"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    "http://localhost:8080", 
    "http://localhost:8081"
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/messages', messageRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    service: 'messaging-service',
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Initialize Socket.io
initializeSocket(io);

// Make io accessible to routes
app.set('io', io);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 Messaging service running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
});

module.exports = { app, server, io };

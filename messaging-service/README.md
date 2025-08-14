# Messaging Service

A dedicated microservice for handling real-time messaging functionality for the Insight Advantage platform.

## Features

- Real-time messaging using Socket.IO
- Message persistence with SQL Server
- JWT-based authentication
- Conversation management
- Read receipts and typing indicators
- Message validation and sanitization

## Project Structure

```
src/
├── app.js              # Main application file
├── controllers/        # Route controllers
│   └── messageController.js
├── models/            # Database models
│   ├── index.js
│   └── Message.js
├── routes/            # API routes
│   └── messageRoutes.js
├── middleware/        # Custom middleware
│   ├── auth.js
│   └── validation.js
├── services/          # Business logic
│   └── messageService.js
├── socket/            # Socket.IO handlers
│   └── socketHandler.js
├── utils/             # Utility functions
│   └── helpers.js
└── config/            # Configuration files
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Configure your database and JWT settings in `.env`

4. Start the service:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Messages
- `GET /api/messages/conversation/:userId/:otherUserId` - Get conversation between two users
- `POST /api/messages/send` - Send a new message
- `PATCH /api/messages/:messageId/read` - Mark message as read
- `GET /api/messages/conversations/:userId` - Get user's conversations
- `GET /api/messages/unread/:userId` - Get unread message count

### Health Check
- `GET /health` - Service health check

## Socket.IO Events

### Client to Server
- `join_conversation` - Join a conversation room
- `leave_conversation` - Leave a conversation room
- `typing` - Indicate typing
- `stop_typing` - Stop typing indication
- `message_read` - Mark message as read

### Server to Client
- `new_message` - New message received
- `user_typing` - User typing indication
- `message_read_receipt` - Message read receipt

## Authentication

All API endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Environment Variables

- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 5001)
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_NAME` - Database name
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - JWT secret key
- `FRONTEND_URL` - Frontend URL for CORS

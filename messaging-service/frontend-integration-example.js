// messaging-integration.js
// Frontend integration example for messaging service

class MessagingClient {
  constructor() {
    this.socket = null;
    this.token = localStorage.getItem('token');
    this.baseUrl = 'http://localhost:5001/api/messages';
  }

  // Initialize connection after user login
  async initialize() {
    if (!this.token) {
      throw new Error('No authentication token found');
    }

    // Initialize Socket.IO connection
    this.socket = io('http://localhost:5001', {
      auth: {
        token: this.token
      }
    });

    this.setupSocketListeners();
  }

  setupSocketListeners() {
    this.socket.on('connect', () => {
      console.log('Connected to messaging service');
    });

    this.socket.on('new_message', (message) => {
      console.log('New message received:', message);
      // Handle new message in UI
      this.handleNewMessage(message);
    });

    this.socket.on('user_typing', (data) => {
      console.log('User typing:', data);
      // Show typing indicator in UI
      this.showTypingIndicator(data);
    });

    this.socket.on('message_read_receipt', (data) => {
      console.log('Message read:', data);
      // Update message status in UI
      this.updateMessageStatus(data);
    });
  }

  // REST API Methods
  async getConversations(userId) {
    const response = await fetch(`${this.baseUrl}/conversations/${userId}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  async getConversation(userId, otherUserId, page = 1) {
    const response = await fetch(`${this.baseUrl}/conversation/${userId}/${otherUserId}?page=${page}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  async sendMessage(messageData) {
    const response = await fetch(`${this.baseUrl}/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(messageData)
    });
    return response.json();
  }

  async markAsRead(messageId, userId) {
    const response = await fetch(`${this.baseUrl}/${messageId}/read`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId })
    });
    return response.json();
  }

  async getUnreadCount(userId) {
    const response = await fetch(`${this.baseUrl}/unread/${userId}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  // Socket.IO Methods
  joinConversation(otherUserId) {
    this.socket.emit('join_conversation', { otherUserId });
  }

  leaveConversation(otherUserId) {
    this.socket.emit('leave_conversation', { otherUserId });
  }

  sendTyping(otherUserId) {
    this.socket.emit('typing', { otherUserId });
  }

  stopTyping(otherUserId) {
    this.socket.emit('stop_typing', { otherUserId });
  }

  markMessageRead(messageId, senderId) {
    this.socket.emit('message_read', { messageId, senderId });
  }

  // UI Event Handlers (implement these based on your UI)
  handleNewMessage(message) {
    // Add message to conversation UI
    console.log('Handle new message:', message);
  }

  showTypingIndicator(data) {
    // Show/hide typing indicator
    console.log('Show typing indicator:', data);
  }

  updateMessageStatus(data) {
    // Update message read status
    console.log('Update message status:', data);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}

// Usage Example
const messaging = new MessagingClient();

// After user login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // Login to main backend
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const { token, user } = await response.json();
  localStorage.setItem('token', token);
  
  // Initialize messaging with same token
  messaging.token = token;
  await messaging.initialize();
  
  // Now you can use messaging features
  const conversations = await messaging.getConversations(user.id);
  console.log('User conversations:', conversations);
});

// Export for use in other files
export default MessagingClient;

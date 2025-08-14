const axios = require('axios');

class MessagingServiceClient {
  constructor() {
    this.baseURL = process.env.MESSAGING_SERVICE_URL || 'http://localhost:5001';

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000 // 10 seconds timeout
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[MessagingService] ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('[MessagingService] Request error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        console.error('[MessagingService] Response error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Get all conversations for a user
  async getConversations(userId, authToken) {
    try {
      const response = await this.client.get(`/api/messages/conversations/${userId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get conversations: ${error.message}`);
    }
  }

  // Get messages between two users
  async getConversation(userId, otherUserId, page = 1, limit = 50, authToken) {
    try {
      const response = await this.client.get(`/api/messages/conversations/${userId}/${otherUserId}`, {
        params: { page, limit },
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get conversation: ${error.message}`);
    }
  }

  // Send a new message
  async sendMessage(messageData, authToken) {
    try {
      const response = await this.client.post('/api/messages/send', messageData, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to send message: ${error.message}`);
    }
  }

  // Mark message as read
  async markMessageAsRead(messageId, userId, authToken) {
    try {
      const response = await this.client.patch(`/api/messages/${messageId}/read`, { userId }, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to mark message as read: ${error.message}`);
    }
  }

  // Get unread message count for a user
  async getUnreadCount(userId, authToken) {
    try {
      const response = await this.client.get(`/api/messages/unread-count/${userId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get unread count: ${error.message}`);
    }
  }

  // Health check for the messaging service
  async healthCheck() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`Messaging service health check failed: ${error.message}`);
    }
  }
}

// Export a singleton instance
module.exports = new MessagingServiceClient();

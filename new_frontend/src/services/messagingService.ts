import api from './api';

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  conversation_id: number;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'system';
  file_url?: string;
  file_name?: string;
  file_size?: number;
  is_read: boolean;
  read_at?: string;
  is_deleted: boolean;
  deleted_at?: string;
  reply_to_message_id?: number;
  metadata?: string;
  created_at: string;
  updated_at: string;
  sent_at?: string;
}

export interface Conversation {
  id: string;
  participant_1_id: number;
  participant_2_id: number;
  type: 'direct' | 'group' | 'support';
  title?: string;
  last_message_id?: number;
  last_message_at?: string;
  last_message_content?: string;
  last_message_sender_id?: number;
  unread_count_participant_1: number;
  unread_count_participant_2: number;
  is_active: boolean;
  is_archived_participant_1: boolean;
  is_archived_participant_2: boolean;
  is_blocked: boolean;
  blocked_by?: number;
  blocked_at?: string;
  metadata?: string;
  created_at: string;
  updated_at: string;
}

export interface SendMessageRequest {
  recipient_id: number;
  content: string;
  message_type?: 'text' | 'file' | 'image' | 'system';
  subject?: string;
  request_id?: number;
}

export const messagingService = {
  // Get all conversations for the authenticated user
  getConversations: async (): Promise<Conversation[]> => {
    const response = await api.get('/messaging/conversations');
    return response.data.data;
  },

  // Get messages between authenticated user and another user
  getConversation: async (otherUserId: number, page: number = 1, limit: number = 50): Promise<Message[]> => {
    const response = await api.get(`/messaging/conversations/${otherUserId}`, {
      params: { page, limit }
    });
    return response.data.data;
  },

  // Send a new message
  sendMessage: async (messageData: SendMessageRequest): Promise<Message> => {
    const response = await api.post('/messaging/conversations', messageData);
    return response.data.data;
  },

  // Mark a message as read
  markMessageAsRead: async (messageId: number): Promise<{ success: boolean }> => {
    const response = await api.post(`/messaging/messages/${messageId}/read`);
    return response.data.data;
  },

  // Get unread message count for the authenticated user
  getUnreadCount: async (): Promise<{ count: number }> => {
    const response = await api.get('/messaging/unread-count');
    return response.data.data;
  },

  // Health check for the messaging service
  healthCheck: async (): Promise<{ status: string }> => {
    const response = await api.get('/messaging/health');
    return response.data.data;
  }
}; 
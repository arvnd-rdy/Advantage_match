const { Message, Conversation } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../models');
const { formatResponse, formatError, sanitizeMessage } = require('../utils/helpers');
const messageService = require('../services/messageService');

class MessageController {
  
  // Get all messages between two users
  async getConversation(req, res) {
    try {
      const { userId, otherUserId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      
      const offset = (page - 1) * limit;
      
      // First, find or create conversation
      let conversation = await Conversation.findOne({
        where: {
          [Op.or]: [
            { participant_1_id: userId, participant_2_id: otherUserId },
            { participant_1_id: otherUserId, participant_2_id: userId }
          ]
        }
      });
      
      if (!conversation) {
        // Create new conversation
        conversation = await Conversation.create({
          participant_1_id: Math.min(parseInt(userId), parseInt(otherUserId)),
          participant_2_id: Math.max(parseInt(userId), parseInt(otherUserId)),
          type: 'direct'
        });
      }
      
      const messages = await Message.findAndCountAll({
        where: {
          conversation_id: conversation.id
        },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });
      
      res.json(formatResponse(true, messages.rows.reverse(), null, {
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: messages.count,
          pages: Math.ceil(messages.count / limit)
        }
      }));
    } catch (error) {
      console.error('Error fetching conversation:', error);
      res.status(500).json(formatError('Failed to fetch conversation', error));
    }
  }
  
  // Send a new message
  async sendMessage(req, res) {
    try {
      const { sender_id, receiver_id, recipient_id, content, message_type = 'text' } = req.body;
      
      // Handle both receiver_id and recipient_id for compatibility
      const receiverId = receiver_id || recipient_id;
      
      if (!sender_id || !receiverId || !content) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      // Find or create conversation
      let conversation = await Conversation.findOne({
        where: {
          [Op.or]: [
            { participant_1_id: sender_id, participant_2_id: receiverId },
            { participant_1_id: receiverId, participant_2_id: sender_id }
          ]
        }
      });
      
      if (!conversation) {
        // Create new conversation
        conversation = await Conversation.create({
          participant_1_id: Math.min(parseInt(sender_id), parseInt(receiverId)),
          participant_2_id: Math.max(parseInt(sender_id), parseInt(receiverId)),
          type: 'direct'
        });
      }
      
      const message = await Message.create({
        sender_id,
        receiver_id: receiverId,
        conversation_id: conversation.id,
        content: sanitizeMessage(content),
        message_type
      });
      
      // Update conversation with last message info
      await conversation.update({
        last_message_id: message.id,
        last_message_at: message.created_at,
        last_message_content: message.content,
        last_message_sender_id: message.sender_id
      });
      
      // Emit socket event for real-time messaging
      const io = req.app.get('io');
      if (io) {
        const messageData = {
          id: message.id,
          sender_id: message.sender_id,
          receiver_id: message.receiver_id,
          conversation_id: message.conversation_id,
          content: message.content,
          message_type: message.message_type,
          created_at: message.created_at,
          is_read: message.is_read
        };
        
        // Send to both sender and receiver
        io.to(`user_${receiverId}`).emit('new_message', messageData);
        io.to(`user_${sender_id}`).emit('new_message', messageData);
      }
      
      res.status(201).json(formatResponse(true, message));
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json(formatError('Failed to send message', error));
    }
  }
  
  // Mark message as read
  async markAsRead(req, res) {
    try {
      const { messageId } = req.params;
      const { userId } = req.body;
      
      const message = await Message.findByPk(messageId);
      
      if (!message) {
        return res.status(404).json(formatError(new Error('Message not found'), 404));
      }
      
      if (message.receiver_id !== parseInt(userId)) {
        return res.status(403).json(formatError(new Error('Unauthorized'), 403));
      }
      
      await message.update({
        is_read: true,
        read_at: new Date()
      });
      
      res.json(formatResponse(true, null, 'Message marked as read'));
    } catch (error) {
      console.error('Error marking message as read:', error);
      res.status(500).json(formatError('Failed to mark message as read', error));
    }
  }
  
  // Get user's conversations list
  async getConversations(req, res) {
    try {
      const { userId } = req.params;
      const currentUserId = parseInt(userId);
      
      const conversations = await Conversation.findAll({
        where: {
          [Op.or]: [
            { participant_1_id: currentUserId },
            { participant_2_id: currentUserId }
          ],
          is_active: true
        },
        order: [['last_message_at', 'DESC']]
      });
      
      // Process conversations to add other user info and message details
      const processedConversations = await Promise.all(conversations.map(async (conversation) => {
        const otherUserId = conversation.participant_1_id === currentUserId 
          ? conversation.participant_2_id 
          : conversation.participant_1_id;
        
        // Get unread count for this conversation
        const unreadCount = await Message.count({
          where: {
            conversation_id: conversation.id,
            receiver_id: currentUserId,
            is_read: false
          }
        });
        
        return {
          conversation_id: conversation.id,
          other_user_id: otherUserId,
          last_message_time: conversation.last_message_at,
          last_message: conversation.last_message_content || '',
          unread_count: unreadCount,
          is_archived: conversation.participant_1_id === currentUserId 
            ? conversation.is_archived_participant_1 
            : conversation.is_archived_participant_2
        };
      }));
      
      res.json(formatResponse(true, processedConversations));
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json(formatError('Failed to fetch conversations', error));
    }
  }
  
  // Get unread message count
  async getUnreadCount(req, res) {
    try {
      const { userId } = req.params;
      
      const unreadCount = await Message.count({
        where: {
          receiver_id: userId,
          is_read: false
        }
      });
      
      res.json(formatResponse(true, { unreadCount }));
    } catch (error) {
      console.error('Error fetching unread count:', error);
      res.status(500).json(formatError('Failed to fetch unread count', error));
    }
  }
}

module.exports = new MessageController();

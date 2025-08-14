class MessageService {
  constructor() {
    // Initialize service
  }

  // Format message for client
  formatMessage(message) {
    return {
      id: message.id,
      sender_id: message.sender_id,
      receiver_id: message.receiver_id,
      conversation_id: message.conversation_id,
      content: message.content,
      message_type: message.message_type,
      file_url: message.file_url,
      file_name: message.file_name,
      file_size: message.file_size,
      is_read: message.is_read,
      read_at: message.read_at,
      created_at: message.created_at,
      updated_at: message.updated_at
    };
  }

  // Format conversation for client
  formatConversation(conversation) {
    return {
      id: conversation.id,
      participant_1_id: conversation.participant_1_id,
      participant_2_id: conversation.participant_2_id,
      type: conversation.type,
      title: conversation.title,
      last_message_id: conversation.last_message_id,
      last_message_at: conversation.last_message_at,
      last_message_content: conversation.last_message_content,
      last_message_sender_id: conversation.last_message_sender_id,
      unread_count_participant_1: conversation.unread_count_participant_1,
      unread_count_participant_2: conversation.unread_count_participant_2,
      is_active: conversation.is_active,
      is_archived_participant_1: conversation.is_archived_participant_1,
      is_archived_participant_2: conversation.is_archived_participant_2,
      is_blocked: conversation.is_blocked,
      blocked_by: conversation.blocked_by,
      blocked_at: conversation.blocked_at,
      created_at: conversation.created_at,
      updated_at: conversation.updated_at
    };
  }
}

module.exports = new MessageService();

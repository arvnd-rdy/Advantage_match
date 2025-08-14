const { DataTypes } = require('sequelize');

const ConversationModel = (sequelize) => {
  return sequelize.define('Conversation', {
    id: { 
      type: DataTypes.INTEGER, 
      primaryKey: true,
      autoIncrement: true
    },
    participant_1_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false 
    },
    participant_2_id: { 
      type: DataTypes.INTEGER, 
      allowNull: false 
    },
    type: { 
      type: DataTypes.STRING(50), 
      defaultValue: 'direct',
      validate: {
        isIn: [['direct', 'group', 'support']]
      }
    },
    title: DataTypes.STRING,
    last_message_id: DataTypes.INTEGER,
    last_message_at: DataTypes.DATE,
    last_message_content: DataTypes.TEXT,
    last_message_sender_id: DataTypes.INTEGER,
    unread_count_participant_1: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0 
    },
    unread_count_participant_2: { 
      type: DataTypes.INTEGER, 
      defaultValue: 0 
    },
    is_active: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: true 
    },
    is_archived_participant_1: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    is_archived_participant_2: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    is_blocked: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    blocked_by: DataTypes.INTEGER,
    blocked_at: DataTypes.DATE,
    metadata: DataTypes.TEXT, // JSON string for additional data
    created_at: { 
      type: DataTypes.DATE, 
      defaultValue: DataTypes.NOW 
    },
    updated_at: { 
      type: DataTypes.DATE, 
      defaultValue: DataTypes.NOW 
    }
  }, {
    tableName: 'conversations',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        fields: ['participant_1_id', 'participant_2_id'],
        unique: true
      },
      {
        fields: ['participant_1_id']
      },
      {
        fields: ['participant_2_id']
      },
      {
        fields: ['last_message_at']
      },
      {
        fields: ['is_active']
      }
    ]
  });
};

module.exports = ConversationModel; 
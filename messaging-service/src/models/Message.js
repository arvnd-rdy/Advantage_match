const { DataTypes } = require('sequelize');

const MessageModel = (sequelize) => {
  return sequelize.define('Message', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    sender_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    receiver_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    conversation_id: {
      type: DataTypes.STRING,
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    message_type: { 
      type: DataTypes.STRING(50), 
      defaultValue: 'text',
      validate: {
        isIn: [['text', 'file', 'image', 'system']]
      }
    },
    file_url: DataTypes.STRING,
    file_name: DataTypes.STRING,
    file_size: DataTypes.INTEGER,
    is_read: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    read_at: DataTypes.DATE,
    is_deleted: { 
      type: DataTypes.BOOLEAN, 
      defaultValue: false 
    },
    deleted_at: DataTypes.DATE,
    reply_to_message_id: DataTypes.INTEGER,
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
    tableName: 'messages',
    timestamps: false,
    freezeTableName: true,
    indexes: [
      {
        fields: ['conversation_id', 'created_at']
      },
      {
        fields: ['sender_id']
      },
      {
        fields: ['receiver_id']
      },
      {
        fields: ['is_read']
      }
    ]
  });
};

module.exports = MessageModel;

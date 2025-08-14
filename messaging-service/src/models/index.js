const sequelize = require('../config/database');
const MessageModel = require('./Message');
const ConversationModel = require('./Conversation');

// Initialize models
const Message = MessageModel(sequelize);
const Conversation = ConversationModel(sequelize);

// Define associations
Message.belongsTo(Conversation, { foreignKey: 'conversation_id', targetKey: 'id' });
Conversation.hasMany(Message, { foreignKey: 'conversation_id', sourceKey: 'id' });

// Test database connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Just validate models without altering tables
    await sequelize.sync({ force: false, alter: false });
    console.log('✅ Database models validated.');
    
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    return false;
  }
}

// Export models and connection test
module.exports = {
  sequelize,
  Message,
  Conversation,
  testConnection
};

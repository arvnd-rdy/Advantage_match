const { sequelize } = require('./src/models');

async function checkConversationsTable() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully');
    
    const [results] = await sequelize.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'conversations' 
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('Current conversations table structure:');
    console.table(results);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkConversationsTable(); 
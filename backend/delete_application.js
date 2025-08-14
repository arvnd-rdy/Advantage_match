const db = require('./models');
const { RequestApplication } = db;

async function deleteApplication() {
  try {
    console.log('🗑️ Deleting existing application for testing...');
    
    const result = await RequestApplication.destroy({
      where: {
        consulting_request_id: 1019,
        consultant_id: 1
      }
    });
    
    console.log('✅ Deleted', result, 'application(s)');
    
    await db.sequelize.close();
  } catch (error) {
    console.error('❌ Error deleting application:', error);
  }
}

deleteApplication();

const sequelize = require('../config/sequelize');

async function checkTableSchema() {
  try {
    await sequelize.authenticate();
    const [results] = await sequelize.query("SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'organization_profiles' ORDER BY ORDINAL_POSITION");
    console.log('Current organization_profiles schema:');
    results.forEach(column => {
      console.log(`  ${column.COLUMN_NAME} - ${column.DATA_TYPE} - Null: ${column.IS_NULLABLE} - Default: ${column.COLUMN_DEFAULT}`);
    });
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkTableSchema();

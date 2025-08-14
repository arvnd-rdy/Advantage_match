const { sequelize } = require('../models');

async function checkConversationsTable() {
  console.log('🔍 [CHECK] Checking conversations table...');
  
  try {
    // Test 1: Verify database connection
    console.log('🔍 [TEST 1] Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ [TEST 1] Database connection successful');

    // Test 2: Check if conversations table exists
    console.log('🔍 [TEST 2] Checking if conversations table exists...');
    const [results] = await sequelize.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_NAME = 'conversations'
    `);
    
    if (results.length > 0) {
      console.log('✅ [TEST 2] Conversations table exists');
    } else {
      console.log('❌ [TEST 2] Conversations table does not exist');
      return;
    }

    // Test 3: Check table structure
    console.log('🔍 [TEST 3] Checking table structure...');
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'conversations'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('📋 Table structure:');
    columns.forEach(col => {
      console.log(`  ${col.COLUMN_NAME}: ${col.DATA_TYPE} ${col.IS_NULLABLE === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });

    // Test 4: Check primary key
    console.log('🔍 [TEST 4] Checking primary key...');
    const [pkResults] = await sequelize.query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE TABLE_NAME = 'conversations' 
      AND CONSTRAINT_NAME LIKE '%PK%'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('📋 Primary key columns:');
    pkResults.forEach(pk => {
      console.log(`  ${pk.COLUMN_NAME}`);
    });

    // Test 5: Try a simple query
    console.log('🔍 [TEST 5] Testing simple query...');
    const [testResults] = await sequelize.query(`
      SELECT TOP 1 participant_1_id, participant_2_id 
      FROM conversations
    `);
    console.log('✅ [TEST 5] Simple query works');

    console.log('\n🎉 [CHECK] Conversations table is ready!');

  } catch (error) {
    console.error('❌ [CHECK] Error:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await sequelize.close();
    console.log('🔍 [CHECK] Database connection closed');
  }
}

// Run the check
checkConversationsTable(); 
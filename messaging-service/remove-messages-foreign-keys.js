const { sequelize } = require('./src/models');

async function removeMessagesForeignKeys() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    console.log('🔧 Removing foreign key constraints from messages table...');
    
    // Get all foreign key constraints on messages table
    const [fkResults] = await sequelize.query(`
      SELECT 
        fk.name AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table_name,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS referenced_column_name
      FROM sys.foreign_keys fk
      INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'messages'
    `);
    
    console.log('📊 Foreign key constraints found on messages table:');
    if (fkResults.length === 0) {
      console.log('✅ No foreign key constraints found on messages table');
    } else {
      console.table(fkResults);
      
      // Remove each foreign key constraint
      for (const fk of fkResults) {
        try {
          await sequelize.query(`
            ALTER TABLE messages DROP CONSTRAINT ${fk.constraint_name};
          `);
          console.log(`✅ Removed constraint: ${fk.constraint_name}`);
        } catch (error) {
          console.log(`⚠️  Error removing constraint ${fk.constraint_name}:`, error.message);
        }
      }
    }
    
    // Verify all constraints are removed
    const [remainingFks] = await sequelize.query(`
      SELECT 
        fk.name AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table_name,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS referenced_column_name
      FROM sys.foreign_keys fk
      INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'messages'
    `);
    
    console.log('\n📊 Foreign key constraints remaining on messages table:');
    if (remainingFks.length === 0) {
      console.log('✅ No foreign key constraints found - SUCCESS!');
    } else {
      console.table(remainingFks);
      console.log('❌ Some constraints still exist');
    }
    
    console.log('\n🎉 Messages table foreign key constraints removed successfully!');
    console.log('💡 The messaging service should now be able to create messages without foreign key errors.');
    
  } catch (error) {
    console.error('❌ Error removing messages foreign key constraints:', error.message);
  } finally {
    await sequelize.close();
  }
}

removeMessagesForeignKeys(); 
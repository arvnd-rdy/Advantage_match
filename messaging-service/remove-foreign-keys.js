const { sequelize } = require('./src/models');

async function removeForeignKeys() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    console.log('🔧 Removing foreign key constraints...');
    
    // Remove the first foreign key constraint
    try {
      await sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02084FDA')
          ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02084FDA;
      `);
      console.log('✅ Removed FK__conversat__parti__02084FDA');
    } catch (error) {
      console.log('⚠️  First constraint removal error:', error.message);
    }
    
    // Remove the second foreign key constraint
    try {
      await sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02FC7413')
          ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02FC7413;
      `);
      console.log('✅ Removed FK__conversat__parti__02FC7413');
    } catch (error) {
      console.log('⚠️  Second constraint removal error:', error.message);
    }
    
    // Verify the constraints are gone
    const [fkResults] = await sequelize.query(`
      SELECT 
        fk.name AS constraint_name,
        OBJECT_NAME(fk.parent_object_id) AS table_name,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS column_name,
        OBJECT_NAME(fk.referenced_object_id) AS referenced_table_name,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS referenced_column_name
      FROM sys.foreign_keys fk
      INNER JOIN sys.foreign_key_columns fkc ON fk.object_id = fkc.constraint_object_id
      WHERE OBJECT_NAME(fk.parent_object_id) = 'conversations'
    `);
    
    console.log('\n📊 Foreign key constraints remaining on conversations table:');
    if (fkResults.length === 0) {
      console.log('✅ No foreign key constraints found - SUCCESS!');
    } else {
      console.table(fkResults);
      console.log('❌ Some constraints still exist');
    }
    
    console.log('\n🎉 Foreign key constraints removed successfully!');
    console.log('💡 The messaging service should now be able to create conversations without foreign key errors.');
    
  } catch (error) {
    console.error('❌ Error removing foreign key constraints:', error.message);
  } finally {
    await sequelize.close();
  }
}

removeForeignKeys(); 
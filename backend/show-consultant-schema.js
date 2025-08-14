const sql = require('mssql');
const config = require('./config/config.json').development;

async function showConsultantSchema() {
  try {
    console.log('🔍 CONSULTANT_PROFILES TABLE SCHEMA');
    console.log('====================================');
    
    // Connect to database
    const pool = await sql.connect(config);
    console.log('✅ Connected to database\n');

    // Get table schema information
    const result = await pool.request()
      .query(`
        SELECT 
          COLUMN_NAME,
          DATA_TYPE,
          IS_NULLABLE,
          COLUMN_DEFAULT,
          CHARACTER_MAXIMUM_LENGTH,
          NUMERIC_PRECISION,
          NUMERIC_SCALE
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'consultant_profiles'
        ORDER BY ORDINAL_POSITION
      `);

    console.log(`📋 Total Columns: ${result.recordset.length}\n`);

    if (result.recordset.length === 0) {
      console.log('❌ No columns found for consultant_profiles table');
      return;
    }

    // Display each column
    result.recordset.forEach((column, index) => {
      console.log(`${index + 1}. ${column.COLUMN_NAME}`);
      console.log(`   Type: ${column.DATA_TYPE}`);
      
      if (column.CHARACTER_MAXIMUM_LENGTH) {
        console.log(`   Length: ${column.CHARACTER_MAXIMUM_LENGTH}`);
      }
      
      if (column.NUMERIC_PRECISION) {
        console.log(`   Precision: ${column.NUMERIC_PRECISION}`);
      }
      
      if (column.NUMERIC_SCALE) {
        console.log(`   Scale: ${column.NUMERIC_SCALE}`);
      }
      
      console.log(`   Nullable: ${column.IS_NULLABLE}`);
      
      if (column.COLUMN_DEFAULT) {
        console.log(`   Default: ${column.COLUMN_DEFAULT}`);
      }
      
      console.log('');
    });

    // Get primary key information
    const pkResult = await pool.request()
      .query(`
        SELECT 
          COLUMN_NAME
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
        WHERE TABLE_NAME = 'consultant_profiles' 
        AND CONSTRAINT_NAME LIKE '%PK%'
      `);

    if (pkResult.recordset.length > 0) {
      console.log('🔑 PRIMARY KEY:');
      pkResult.recordset.forEach(pk => {
        console.log(`   - ${pk.COLUMN_NAME}`);
      });
      console.log('');
    }

    // Get foreign key information
    const fkResult = await pool.request()
      .query(`
        SELECT 
          COLUMN_NAME,
          CONSTRAINT_NAME
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
        WHERE TABLE_NAME = 'consultant_profiles' 
        AND CONSTRAINT_NAME LIKE '%FK%'
      `);

    if (fkResult.recordset.length > 0) {
      console.log('🔗 FOREIGN KEYS:');
      fkResult.recordset.forEach(fk => {
        console.log(`   - ${fk.COLUMN_NAME} (${fk.CONSTRAINT_NAME})`);
      });
      console.log('');
    }

    await pool.close();
    console.log('✅ Database connection closed');

  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

showConsultantSchema(); 
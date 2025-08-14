const sql = require('mssql');
require('dotenv').config();

const config = {
  database: process.env.DB_DATABASE || 'insight_advantage',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD, // Remove hardcoded password
  server: process.env.DB_SERVER || 'localhost',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || false,
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
  },
};

async function checkConnectionRequestsTable() {
  try {
    console.log('🔍 CONNECTION REQUESTS TABLE CHECK\n');
    console.log('=' .repeat(60));
    
    // Test connection
    await sql.connect(config);
    console.log('✅ Database connection successful\n');
    
    // Check if connection_requests table exists
    console.log('📋 CHECKING CONNECTION_REQUESTS TABLE:');
    console.log('-'.repeat(40));
    
    try {
      const tableExists = await sql.query(`
        SELECT COUNT(*) as count
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_NAME = 'connection_requests'
      `);
      
      if (tableExists.recordset[0].count > 0) {
        console.log('✅ connection_requests table exists');
        
        // Check table structure
        const columns = await sql.query(`
          SELECT 
            COLUMN_NAME,
            DATA_TYPE,
            IS_NULLABLE,
            COLUMN_DEFAULT
          FROM INFORMATION_SCHEMA.COLUMNS
          WHERE TABLE_NAME = 'connection_requests'
          ORDER BY ORDINAL_POSITION
        `);
        
        console.log('\nTable structure:');
        columns.recordset.forEach(col => {
          console.log(`  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} (${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'})`);
        });
        
        // Check existing data
        const count = await sql.query(`
          SELECT COUNT(*) as count
          FROM connection_requests
        `);
        
        console.log(`\nTotal connection requests: ${count.recordset[0].count}`);
        
      } else {
        console.log('❌ connection_requests table does not exist');
        console.log('Creating connection_requests table...');
        
        // Create the table
        await sql.query(`
          CREATE TABLE connection_requests (
            id INT IDENTITY(1,1) PRIMARY KEY,
            organization_id INT NOT NULL,
            consultant_id INT NOT NULL,
            message NVARCHAR(MAX),
            status NVARCHAR(50) DEFAULT 'pending',
            created_at DATETIMEOFFSET DEFAULT GETDATE(),
            updated_at DATETIMEOFFSET DEFAULT GETDATE(),
            FOREIGN KEY (organization_id) REFERENCES organization_profiles(id),
            FOREIGN KEY (consultant_id) REFERENCES consultant_profiles(id)
          )
        `);
        
        console.log('✅ connection_requests table created successfully');
      }
      
    } catch (error) {
      console.log('❌ Error checking/creating table:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error in analysis:', error.message);
  } finally {
    // No sequelize.close() here as sql.close() is not a standard method for mssql.js
    // If you need to close the connection, you would need to manage the pool directly.
  }
}

checkConnectionRequestsTable(); 
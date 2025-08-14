const { sequelize } = require('../models');

const createConnectionRequestsTable = async () => {
  try {
    console.log('🔄 Creating connection_requests table...');
    
    // Check if table exists
    const [tableExists] = await sequelize.query(`
      SELECT COUNT(*) as count FROM sysobjects WHERE name='connection_requests' AND xtype='U'
    `);
    
    if (tableExists[0].count > 0) {
      console.log('⚠️ connection_requests table already exists, skipping creation');
      return;
    }
    
    // Create the table
    await sequelize.query(`
      CREATE TABLE connection_requests (
        id INT IDENTITY(1,1) PRIMARY KEY,
        organization_id INT NOT NULL,
        consultant_id INT NOT NULL,
        message NVARCHAR(MAX),
        status NVARCHAR(50) NOT NULL DEFAULT 'pending',
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
      )
    `);
    
    console.log('✅ connection_requests table created successfully');
    
    // Add check constraint for status
    await sequelize.query(`
      ALTER TABLE connection_requests 
      ADD CONSTRAINT CHK_connection_requests_status 
      CHECK (status IN ('pending', 'accepted', 'declined'))
    `);
    
    console.log('✅ Status constraint added');
    
    // Add foreign key constraints
    await sequelize.query(`
      ALTER TABLE connection_requests
      ADD CONSTRAINT FK_connection_requests_organization
      FOREIGN KEY (organization_id) REFERENCES organization_profiles(id)
    `);
    
    await sequelize.query(`
      ALTER TABLE connection_requests
      ADD CONSTRAINT FK_connection_requests_consultant
      FOREIGN KEY (consultant_id) REFERENCES consultant_profiles(id)
    `);
    
    console.log('✅ Foreign key constraints added');
    
    // Add unique constraint
    await sequelize.query(`
      ALTER TABLE connection_requests
      ADD CONSTRAINT UQ_connection_requests_unique
      UNIQUE (organization_id, consultant_id)
    `);
    
    console.log('✅ Unique constraint added');
    
    // Create indexes
    await sequelize.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_connection_requests_organization')
      CREATE INDEX idx_connection_requests_organization ON connection_requests (organization_id)
    `);
    
    await sequelize.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_connection_requests_consultant')
      CREATE INDEX idx_connection_requests_consultant ON connection_requests (consultant_id)
    `);
    
    await sequelize.query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'idx_connection_requests_status')
      CREATE INDEX idx_connection_requests_status ON connection_requests (status)
    `);
    
    console.log('✅ Indexes created successfully');
    
    // Verify table creation
    const [results] = await sequelize.query(`
      SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'connection_requests'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('✅ Table structure:');
    results.forEach(row => {
      console.log(`  - ${row.COLUMN_NAME}: ${row.DATA_TYPE} (${row.IS_NULLABLE === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    console.log('✅ connection_requests table setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Error creating connection_requests table:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// Run the script
if (require.main === module) {
  createConnectionRequestsTable()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = createConnectionRequestsTable;

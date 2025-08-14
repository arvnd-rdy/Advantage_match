const fs = require('fs');
const path = require('path');

async function updateDatabaseConfig() {
  try {
    console.log('🔄 Updating messaging service to use same database as main backend...');
    
    // Read the main backend's .env file
    const backendEnvPath = path.join(__dirname, '..', 'backend', '.env');
    const messagingEnvPath = path.join(__dirname, '.env');
    
    if (!fs.existsSync(backendEnvPath)) {
      console.error('❌ Backend .env file not found at:', backendEnvPath);
      return;
    }
    
    const backendEnv = fs.readFileSync(backendEnvPath, 'utf8');
    const messagingEnv = fs.readFileSync(messagingEnvPath, 'utf8');
    
    // Extract database config from backend .env
    const dbConfig = {};
    backendEnv.split('\n').forEach(line => {
      if (line.startsWith('DB_')) {
        const [key, value] = line.split('=');
        if (key && value) {
          dbConfig[key.trim()] = value.trim();
        }
      }
    });
    
    console.log('📊 Backend database config found:');
    console.log('- Database:', dbConfig.DB_DATABASE);
    console.log('- Server:', dbConfig.DB_SERVER);
    console.log('- User:', dbConfig.DB_USER);
    console.log('- Port:', dbConfig.DB_PORT);
    
    // Update messaging service .env
    let updatedEnv = messagingEnv;
    
    // Update database configuration
    updatedEnv = updatedEnv.replace(/DB_DATABASE=.*/g, `DB_DATABASE=${dbConfig.DB_DATABASE || 'insight_advantage'}`);
    updatedEnv = updatedEnv.replace(/DB_SERVER=.*/g, `DB_SERVER=${dbConfig.DB_SERVER || 'localhost'}`);
    updatedEnv = updatedEnv.replace(/DB_USER=.*/g, `DB_USER=${dbConfig.DB_USER || 'sa'}`);
    updatedEnv = updatedEnv.replace(/DB_PASSWORD=.*/g, `DB_PASSWORD=${dbConfig.DB_PASSWORD || 'YourStrong@Passw0rd'}`);
    updatedEnv = updatedEnv.replace(/DB_PORT=.*/g, `DB_PORT=${dbConfig.DB_PORT || '1433'}`);
    
    // Write updated .env file
    fs.writeFileSync(messagingEnvPath, updatedEnv);
    
    console.log('✅ Messaging service .env updated successfully!');
    console.log('📝 Both services now use the same database configuration');
    
    // Create a script to remove the messaging service users table
    const removeUsersTableScript = `
-- Script to remove messaging service users table (since we're using main backend's users table)
-- Run this in SQL Server Management Studio or your database client

-- First, drop foreign key constraints that reference the users table
IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02084FDA')
    ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02084FDA;

IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK__conversat__parti__02FC7413')
    ALTER TABLE conversations DROP CONSTRAINT FK__conversat__parti__02FC7413;

-- Drop the messaging service users table (optional - you can keep it for backup)
-- DROP TABLE IF EXISTS users;

PRINT 'Foreign key constraints removed successfully!';
PRINT 'Messaging service will now use the main backend users table.';
`;

    fs.writeFileSync(path.join(__dirname, 'remove-users-table.sql'), removeUsersTableScript);
    console.log('📄 Created remove-users-table.sql script');
    console.log('💡 Run this SQL script to remove foreign key constraints');
    
  } catch (error) {
    console.error('❌ Error updating database config:', error.message);
  }
}

updateDatabaseConfig(); 
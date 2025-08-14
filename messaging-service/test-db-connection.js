const { testConnection } = require('./src/models');

async function main() {
  console.log('🔍 Testing messaging service database connection...');
  
  try {
    const success = await testConnection();
    
    if (success) {
      console.log('✅ Messaging service database setup completed successfully!');
      console.log('🚀 You can now start the messaging service with: npm start');
    } else {
      console.log('❌ Database setup failed. Please check your local SQL Server connection.');
      console.log('💡 Make sure your local SQL Server is running on localhost:1433');
    }
  } catch (error) {
    console.error('❌ Error during database setup:', error.message);
  }
}

main(); 
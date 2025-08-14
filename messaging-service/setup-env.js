const fs = require('fs');
const path = require('path');

// Default environment variables for messaging service
const envContent = `# Messaging Service Environment Variables
NODE_ENV=development
PORT=5001

# Database Configuration (Local SQL Server)
DB_DATABASE=insight_advantage
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd
DB_SERVER=localhost
DB_PORT=1433
DB_ENCRYPT=false
DB_TRUST_SERVER_CERTIFICATE=true

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# API Key for service-to-service communication
MESSAGING_SERVICE_API_KEY=messaging-service-api-key-2024

# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000

# Socket.IO Configuration
SOCKET_CORS_ORIGIN=http://localhost:3000
`;

const envPath = path.join(__dirname, '.env');

try {
  // Check if .env already exists
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists. Skipping creation.');
    console.log('💡 Make sure MESSAGING_SERVICE_API_KEY is set to: messaging-service-api-key-2024');
  } else {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env file with default configuration');
    console.log('🔑 API Key set to: messaging-service-api-key-2024');
  }
} catch (error) {
  console.error('❌ Error creating .env file:', error.message);
}

console.log('\n📋 Environment Setup Complete!');
console.log('🚀 You can now start the messaging service with: npm start'); 
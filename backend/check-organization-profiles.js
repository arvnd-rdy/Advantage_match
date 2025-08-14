const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize({
  dialect: 'mssql',
  database: 'insight_advantage',
  username: 'sa',
  password: 'YourStrong@Passw0rd',
  host: 'localhost',
  port: 1433,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true
    }
  },
  logging: false
});

async function checkOrganizationProfiles() {
  try {
    console.log('🔗 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // Check organization_profiles table structure
    console.log('\n🏢 Checking organization_profiles table structure...');
    const tableStructure = await sequelize.query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'organization_profiles'
      ORDER BY ORDINAL_POSITION
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log('📋 Organization Profiles Table Structure:');
    tableStructure.forEach((column, index) => {
      console.log(`   ${index + 1}. ${column.COLUMN_NAME} (${column.DATA_TYPE}) - ${column.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Check organization_profiles table data
    console.log('\n🏢 Checking organization_profiles table data...');
    const organizationProfiles = await sequelize.query(`
      SELECT TOP 5 *
      FROM organization_profiles 
      ORDER BY id
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📊 Found ${organizationProfiles.length} organization profiles:`);
    organizationProfiles.forEach((org, index) => {
      console.log(`\n${index + 1}. Organization Profile:`);
      Object.keys(org).forEach(key => {
        console.log(`   ${key}: ${org[key]}`);
      });
    });

    // Check users table for organizations
    console.log('\n👥 Checking users table for organizations...');
    const organizationUsers = await sequelize.query(`
      SELECT 
        id,
        email,
        first_name,
        last_name,
        user_type,
        created_at
      FROM users 
      WHERE user_type = 'organization'
      ORDER BY id
    `, { type: Sequelize.QueryTypes.SELECT });

    console.log(`📊 Found ${organizationUsers.length} organization users:`);
    organizationUsers.forEach((user, index) => {
      console.log(`\n${index + 1}. User ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.first_name} ${user.last_name}`);
      console.log(`   Type: ${user.user_type}`);
      console.log(`   Created: ${user.created_at}`);
    });

    // Check if there are any organization users without profiles
    console.log('\n🔍 Checking for organization users without profiles...');
    const usersWithoutProfiles = await sequelize.query(`
      SELECT 
        u.id,
        u.email,
        u.first_name,
        u.last_name
      FROM users u
      LEFT JOIN organization_profiles op ON u.id = op.user_id
      WHERE u.user_type = 'organization' AND op.id IS NULL
    `, { type: Sequelize.QueryTypes.SELECT });

    if (usersWithoutProfiles.length > 0) {
      console.log(`⚠️  Found ${usersWithoutProfiles.length} organization users without profiles:`);
      usersWithoutProfiles.forEach((user, index) => {
        console.log(`   ${index + 1}. User ID: ${user.id} | ${user.first_name} ${user.last_name} | ${user.email}`);
      });
    } else {
      console.log('✅ All organization users have profiles');
    }

  } catch (error) {
    console.error('❌ Error checking organization profiles:', error);
  } finally {
    await sequelize.close();
  }
}

checkOrganizationProfiles(); 
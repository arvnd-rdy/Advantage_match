const sql = require('mssql');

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

async function checkConsultantProfiles() {
  try {
    console.log('🔗 Connecting to database...');
    await sql.connect(config);
    console.log('✅ Database connected successfully');

    // Check consultant_profiles table structure
    console.log('\n👤 Checking consultant_profiles table structure...');
    const tableStructure = await sql.query(`
      SELECT 
        COLUMN_NAME,
        DATA_TYPE,
        IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = 'consultant_profiles'
      ORDER BY ORDINAL_POSITION
    `);

    console.log('📋 Consultant Profiles Table Structure:');
    tableStructure.recordset.forEach((column, index) => {
      console.log(`   ${index + 1}. ${column.COLUMN_NAME} (${column.DATA_TYPE}) - ${column.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });

    // Check consultant_profiles table data
    console.log('\n👤 Checking consultant_profiles table data...');
    const consultantProfiles = await sql.query(`
      SELECT TOP 10 id, user_id, first_name, last_name, email, specialization, created_at
      FROM consultant_profiles 
      ORDER BY id
    `);

    console.log(`📊 Found ${consultantProfiles.recordset.length} consultant profiles:`);
    consultantProfiles.recordset.forEach((profile, index) => {
      console.log(`\n${index + 1}. Profile ID: ${profile.id}`);
      console.log(`   User ID: ${profile.user_id}`);
      console.log(`   Name: ${profile.first_name} ${profile.last_name}`);
      console.log(`   Email: ${profile.email}`);
      console.log(`   Specialization: ${profile.specialization}`);
      console.log(`   Created: ${profile.created_at}`);
    });

    // Check specifically for user 3022
    console.log('\n🔍 Checking specifically for user 3022...');
    const user3022Profile = await sql.query(`
      SELECT id, user_id, first_name, last_name, email, specialization
      FROM consultant_profiles 
      WHERE user_id = 3022
    `);

    if (user3022Profile.recordset.length > 0) {
      console.log(`✅ Found profile for user 3022:`);
      console.log(`   Profile ID: ${user3022Profile.recordset[0].id}`);
      console.log(`   User ID: ${user3022Profile.recordset[0].user_id}`);
      console.log(`   Name: ${user3022Profile.recordset[0].first_name} ${user3022Profile.recordset[0].last_name}`);
      console.log(`   Email: ${user3022Profile.recordset[0].email}`);
      console.log(`   Specialization: ${user3022Profile.recordset[0].specialization}`);
    } else {
      console.log('❌ No profile found for user 3022');
    }

    // Check all users to see what IDs are available
    console.log('\n👥 Checking all consultant users...');
    const consultantUsers = await sql.query(`
      SELECT id, email, first_name, last_name, user_type
      FROM users 
      WHERE user_type = 'consultant'
      ORDER BY id
    `);

    console.log(`📊 Found ${consultantUsers.recordset.length} consultant users:`);
    consultantUsers.recordset.forEach(user => {
      console.log(`   - ID: ${user.id} | ${user.first_name} ${user.last_name} | ${user.email}`);
    });

  } catch (error) {
    console.error('❌ Error checking consultant profiles:', error);
  } finally {
    // No explicit close needed for mssql, connection is managed by the pool
  }
}

checkConsultantProfiles(); 
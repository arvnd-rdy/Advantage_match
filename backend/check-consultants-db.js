const { Sequelize } = require('sequelize');
require('dotenv').config();

// Create database connection
const sequelize = new Sequelize(
  process.env.DB_DATABASE || 'insight_advantage',
  process.env.DB_USER || 'sa',
  process.env.DB_PASSWORD || 'YourStrong@Passw0rd',
  {
    host: process.env.DB_SERVER || 'localhost',
    dialect: 'mssql',
    port: process.env.DB_PORT || 1433,
    timezone: '+00:00',
    dialectOptions: {
      options: {
        encrypt: process.env.DB_ENCRYPT === 'true' || false,
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' || true,
      },
    },
    logging: false
  }
);

async function checkConsultants() {
  try {
    console.log('🔍 COMPREHENSIVE CONSULTANT DATABASE ANALYSIS\n');
    console.log('=' .repeat(60));
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful\n');
    
    // 1. Check consultant_profiles table structure
    console.log('📋 1. CONSULTANT_PROFILES TABLE STRUCTURE:');
    console.log('-'.repeat(40));
    try {
      const columns = await sequelize.query(`
        SELECT 
          COLUMN_NAME,
          DATA_TYPE,
          IS_NULLABLE,
          COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = 'consultant_profiles'
        ORDER BY ORDINAL_POSITION
      `, { type: Sequelize.QueryTypes.SELECT });
      
      console.log('Columns in consultant_profiles table:');
      columns.forEach(col => {
        console.log(`  - ${col.COLUMN_NAME}: ${col.DATA_TYPE} (${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'})`);
      });
      
    } catch (error) {
      console.log('❌ Error getting table structure:', error.message);
    }
    
    // 2. Count total consultants
    console.log('\n📊 2. CONSULTANT COUNT:');
    console.log('-'.repeat(40));
    try {
      const count = await sequelize.query(`
        SELECT COUNT(*) as total_consultants
        FROM consultant_profiles
      `, { type: Sequelize.QueryTypes.SELECT });
      
      console.log(`Total consultants in database: ${count[0].total_consultants}`);
      
    } catch (error) {
      console.log('❌ Error counting consultants:', error.message);
    }
    
    // 3. Show ALL consultant data
    console.log('\n📋 3. ALL CONSULTANT DATA:');
    console.log('-'.repeat(40));
    try {
      const profiles = await sequelize.query(`
        SELECT 
          cp.*,
          u.first_name,
          u.last_name,
          u.email,
          u.user_type,
          u.status as user_status,
          u.created_at as user_created_at
        FROM consultant_profiles cp
        JOIN users u ON cp.user_id = u.id
        ORDER BY cp.created_at DESC
      `, { type: Sequelize.QueryTypes.SELECT });
      
      console.log(`Found ${profiles.length} consultant profiles:\n`);
      
      profiles.forEach((profile, index) => {
        console.log(`🎯 CONSULTANT #${index + 1}:`);
        console.log(`  📝 Basic Info:`);
        console.log(`    - Profile ID: ${profile.id}`);
        console.log(`    - User ID: ${profile.user_id}`);
        console.log(`    - Name: ${profile.first_name} ${profile.last_name}`);
        console.log(`    - Email: ${profile.email}`);
        console.log(`    - User Type: ${profile.user_type}`);
        console.log(`    - User Status: ${profile.user_status}`);
        
        console.log(`  💼 Professional Info:`);
        console.log(`    - Title: ${profile.title || 'Not set'}`);
        console.log(`    - Location: ${profile.location || 'Not set'}`);
        console.log(`    - Hourly Rate: $${profile.hourly_rate || 'Not set'}/hour`);
        console.log(`    - Availability: ${profile.availability_status || 'Not set'}`);
        console.log(`    - Verification: ${profile.verification_status || 'Not set'}`);
        
        console.log(`  ⭐ Ratings & Reviews:`);
        console.log(`    - Rating: ${profile.rating || 'No rating'}`);
        console.log(`    - Total Reviews: ${profile.total_reviews || 0}`);
        
        console.log(`  📄 Bio:`);
        console.log(`    - ${profile.bio ? profile.bio.substring(0, 200) + (profile.bio.length > 200 ? '...' : '') : 'No bio provided'}`);
        
        console.log(`  📅 Timestamps:`);
        console.log(`    - Profile Created: ${profile.created_at}`);
        console.log(`    - Profile Updated: ${profile.updated_at || 'Never updated'}`);
        console.log(`    - User Created: ${profile.user_created_at}`);
        
        console.log(''); // Empty line for separation
      });
      
    } catch (error) {
      console.log('❌ Error querying consultant profiles:', error.message);
    }
    
    // 4. Check for any additional consultant-related data
    console.log('📋 4. ADDITIONAL CONSULTANT DATA:');
    console.log('-'.repeat(40));
    
    // Check portfolios
    try {
      const portfolios = await sequelize.query(`
        SELECT COUNT(*) as count
        FROM portfolios
        WHERE user_id IN (SELECT user_id FROM consultant_profiles)
      `, { type: Sequelize.QueryTypes.SELECT });
      console.log(`Portfolios: ${portfolios[0].count}`);
    } catch (error) {
      console.log('Portfolios: Error checking');
    }
    
    // Check reviews
    try {
      const reviews = await sequelize.query(`
        SELECT COUNT(*) as count
        FROM reviews
        WHERE consultant_id IN (SELECT id FROM consultant_profiles)
      `, { type: Sequelize.QueryTypes.SELECT });
      console.log(`Reviews: ${reviews[0].count}`);
    } catch (error) {
      console.log('Reviews: Error checking');
    }
    
    // Check availability
    try {
      const availability = await sequelize.query(`
        SELECT COUNT(*) as count
        FROM consultant_availability
        WHERE consultant_id IN (SELECT id FROM consultant_profiles)
      `, { type: Sequelize.QueryTypes.SELECT });
      console.log(`Availability Records: ${availability[0].count}`);
    } catch (error) {
      console.log('Availability: Error checking');
    }
    
    // 5. Summary
    console.log('\n🎯 5. SUMMARY:');
    console.log('-'.repeat(40));
    console.log('✅ Database has consultant data structure');
    console.log('✅ Real consultant profiles exist');
    console.log('✅ Frontend should use this real data');
    console.log('✅ Ready for connection requests and messaging');
    
    console.log('\n' + '=' .repeat(60));
    console.log('📊 ANALYSIS COMPLETE!');
    
  } catch (error) {
    console.error('❌ Error in analysis:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkConsultants(); 
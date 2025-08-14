const sql = require('mssql');
const config = require('./config/config.json').development;

async function showConsultantsTable() {
  try {
    console.log('🔍 CONSULTANT_PROFILES TABLE CONTENTS');
    console.log('=====================================');
    
    // Connect to database
    const pool = await sql.connect(config);
    console.log('✅ Connected to database\n');

    // Get all consultant profiles
    const result = await pool.request()
      .query(`
        SELECT 
          cp.id,
          cp.user_id,
          cp.first_name,
          cp.last_name,
          cp.title,
          cp.location,
          cp.hourly_rate,
          cp.availability_status,
          cp.rating,
          cp.total_reviews,
          cp.bio,
          cp.created_at,
          cp.updated_at,
          u.email,
          u.role,
          u.is_active
        FROM consultant_profiles cp
        LEFT JOIN users u ON cp.user_id = u.id
        ORDER BY cp.id
      `);

    console.log(`📊 Total Records: ${result.recordset.length}\n`);

    if (result.recordset.length === 0) {
      console.log('❌ No consultant profiles found in database');
      return;
    }

    // Display each consultant
    result.recordset.forEach((consultant, index) => {
      console.log(`🎯 CONSULTANT #${index + 1}:`);
      console.log(`   ID: ${consultant.id}`);
      console.log(`   User ID: ${consultant.user_id}`);
      console.log(`   Name: ${consultant.first_name || 'N/A'} ${consultant.last_name || 'N/A'}`);
      console.log(`   Email: ${consultant.email || 'N/A'}`);
      console.log(`   Title: ${consultant.title || 'N/A'}`);
      console.log(`   Location: ${consultant.location || 'N/A'}`);
      console.log(`   Hourly Rate: $${consultant.hourly_rate || 'N/A'}`);
      console.log(`   Availability: ${consultant.availability_status || 'N/A'}`);
      console.log(`   Rating: ${consultant.rating || 'No rating'}`);
      console.log(`   Reviews: ${consultant.total_reviews || 0}`);
      console.log(`   Bio: ${consultant.bio ? consultant.bio.substring(0, 100) + '...' : 'N/A'}`);
      console.log(`   Created: ${consultant.created_at || 'N/A'}`);
      console.log(`   Updated: ${consultant.updated_at || 'N/A'}`);
      console.log(`   Status: ${consultant.is_active ? 'Active' : 'Inactive'}`);
      console.log('');
    });

    await pool.close();
    console.log('✅ Database connection closed');

  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

showConsultantsTable(); 
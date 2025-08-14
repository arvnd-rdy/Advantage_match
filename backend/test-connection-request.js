const { ConnectionRequest, OrganizationProfile, ConsultantProfile, User } = require('./models');

async function testConnectionRequest() {
  try {
    console.log('🧪 TESTING CONNECTION REQUEST FUNCTIONALITY\n');
    console.log('=' .repeat(60));
    
    // Test 1: Check if models are properly loaded
    console.log('✅ Models loaded successfully');
    
    // Test 2: Check if we can find organization and consultant profiles
    const organizations = await OrganizationProfile.findAll({
      include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
      limit: 1
    });
    
    const consultants = await ConsultantProfile.findAll({
      include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }],
      limit: 1
    });
    
    if (organizations.length === 0) {
      console.log('❌ No organization profiles found');
      return;
    }
    
    if (consultants.length === 0) {
      console.log('❌ No consultant profiles found');
      return;
    }
    
    console.log(`✅ Found organization: ${organizations[0].user.first_name} ${organizations[0].user.last_name}`);
    console.log(`✅ Found consultant: ${consultants[0].user.first_name} ${consultants[0].user.last_name}`);
    
    // Test 3: Create a connection request
    console.log('\n📝 Creating test connection request...');
    
    const connectionRequest = await ConnectionRequest.create({
      organization_id: organizations[0].id,
      consultant_id: consultants[0].id,
      message: 'Test connection request from organization to consultant',
      status: 'pending'
    });
    
    console.log(`✅ Connection request created with ID: ${connectionRequest.id}`);
    
    // Test 4: Retrieve the connection request with associations
    const retrievedRequest = await ConnectionRequest.findByPk(connectionRequest.id, {
      include: [
        {
          model: OrganizationProfile,
          as: 'organization',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }]
        },
        {
          model: ConsultantProfile,
          as: 'consultant',
          include: [{ model: User, as: 'user', attributes: ['first_name', 'last_name', 'email'] }]
        }
      ]
    });
    
    console.log('✅ Connection request retrieved with associations:');
    console.log(`   Organization: ${retrievedRequest.organization.user.first_name} ${retrievedRequest.organization.user.last_name}`);
    console.log(`   Consultant: ${retrievedRequest.consultant.user.first_name} ${retrievedRequest.consultant.user.last_name}`);
    console.log(`   Status: ${retrievedRequest.status}`);
    console.log(`   Message: ${retrievedRequest.message}`);
    
    // Test 5: Update status to accepted
    console.log('\n✅ Updating status to accepted...');
    await retrievedRequest.update({ status: 'accepted' });
    console.log('✅ Status updated successfully');
    
    // Test 6: Clean up - delete the test request
    console.log('\n🧹 Cleaning up test data...');
    await connectionRequest.destroy();
    console.log('✅ Test connection request deleted');
    
    console.log('\n🎉 All connection request tests passed!');
    
  } catch (error) {
    console.error('❌ Error testing connection request:', error.message);
    console.error(error.stack);
  }
}

testConnectionRequest(); 
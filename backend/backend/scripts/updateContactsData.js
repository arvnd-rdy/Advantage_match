const sequelize = require('../config/sequelize');
const OrganizationProfile = require('../models/sequelize/OrganizationProfileSequelize');

async function updateContactsData() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');
    
    // Find existing organization
    const organization = await OrganizationProfile.findOne({
      where: { company_name: 'TechCorp Solutions Inc.' }
    });
    
    if (organization) {
      // Create dummy contacts data
      const dummyContacts = [
        {
          id: '1',
          firstName: 'Sarah',
          lastName: 'Johnson',
          jobTitle: 'HR Director',
          email: 'sarah.johnson@techcorp-solutions.com',
          phone: '+1 (416) 555-0123',
          preferred: 'email'
        },
        {
          id: '2',
          firstName: 'Michael',
          lastName: 'Chen',
          jobTitle: 'Operations Manager',
          email: 'michael.chen@techcorp-solutions.com',
          phone: '+1 (416) 555-0124',
          preferred: 'phone'
        },
        {
          id: '3',
          firstName: 'Emily',
          lastName: 'Davis',
          jobTitle: 'Project Coordinator',
          email: 'emily.davis@techcorp-solutions.com',
          phone: '+1 (416) 555-0125',
          preferred: 'message'
        }
      ];
      
      console.log('Updating organization with contacts data...');
      
      // Update the organization with contacts data
      const [updatedRowsCount] = await OrganizationProfile.update({
        contacts: JSON.stringify(dummyContacts),
        // Also update the legacy fields for backward compatibility
        contact_person: 'Sarah Johnson',
        contact_email: 'sarah.johnson@techcorp-solutions.com',
        phone: '+1 (416) 555-0123',
        preferred_communication: 'email'
      }, {
        where: { id: organization.id }
      });
      
      console.log('Updated rows:', updatedRowsCount);
      console.log('Successfully added dummy contacts data to organization:', organization.company_name);
      console.log('Contacts added:', dummyContacts.length);
      
      // Verify the update
      const updatedOrg = await OrganizationProfile.findByPk(organization.id, {
        attributes: ['contacts']
      });
      
      if (updatedOrg && updatedOrg.contacts) {
        const savedContacts = JSON.parse(updatedOrg.contacts);
        console.log('Verification: Contacts saved successfully');
        console.log('Number of contacts in DB:', savedContacts.length);
      } else {
        console.log('Verification: Contacts not found in DB');
      }
      
    } else {
      console.log('No organization found to update');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Stack trace:', error.stack);
  } finally {
    await sequelize.close();
  }
}

updateContactsData();

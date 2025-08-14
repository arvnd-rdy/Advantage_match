const sequelize = require('../config/sequelize');
const OrganizationProfile = require('../models/sequelize/OrganizationProfileSequelize');

async function addContactsFieldAndData() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');
    
    // Add the contacts column if it doesn't exist
    try {
      await sequelize.getQueryInterface().addColumn('organization_profiles', 'contacts', {
        type: sequelize.Sequelize.DataTypes.TEXT,
        allowNull: true,
        comment: 'JSON array of organization contacts'
      });
      console.log('Successfully added contacts field to organization_profiles table');
    } catch (error) {
      if (error.message.includes('Duplicate column name')) {
        console.log('Contacts field already exists');
      } else {
        throw error;
      }
    }
    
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
      
      // Update the organization with contacts data
      await organization.update({
        contacts: JSON.stringify(dummyContacts),
        // Also update the legacy fields for backward compatibility
        contact_person: 'Sarah Johnson',
        contact_email: 'sarah.johnson@techcorp-solutions.com',
        phone: '+1 (416) 555-0123',
        preferred_communication: 'email'
      });
      
      console.log('Successfully added dummy contacts data to organization:', organization.company_name);
      console.log('Contacts added:', dummyContacts.length);
    } else {
      console.log('No organization found to update');
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

addContactsFieldAndData();

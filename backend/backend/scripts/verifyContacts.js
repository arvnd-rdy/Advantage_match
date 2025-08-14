const sequelize = require('../config/sequelize');
const OrganizationProfile = require('../models/sequelize/OrganizationProfileSequelize');

async function checkContactsData() {
  try {
    await sequelize.authenticate();
    const organization = await OrganizationProfile.findOne({
      where: { company_name: 'TechCorp Solutions Inc.' },
      attributes: ['id', 'company_name', 'contacts', 'contact_person', 'contact_email']
    });
    
    if (organization) {
      console.log('Organization found:', organization.company_name);
      console.log('Legacy contact fields:');
      console.log('  - contact_person:', organization.contact_person);
      console.log('  - contact_email:', organization.contact_email);
      console.log('New contacts field:');
      
      if (organization.contacts) {
        const contacts = JSON.parse(organization.contacts);
        console.log('  - Number of contacts:', contacts.length);
        contacts.forEach((contact, index) => {
          console.log(`  - Contact ${index + 1}: ${contact.firstName} ${contact.lastName} (${contact.jobTitle}) - ${contact.email}`);
        });
      } else {
        console.log('  - No contacts data found');
      }
    } else {
      console.log('No organization found');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkContactsData();

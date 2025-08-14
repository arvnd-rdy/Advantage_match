const sequelize = require('../config/sequelize');
const OrganizationProfile = require('../models/sequelize/OrganizationProfileSequelize');

async function addStep3FieldsAndData() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database');
    
    // Fields to add for Step 3
    const fieldsToAdd = [
      { name: 'consulting_types_3a', type: 'NVARCHAR(MAX)', comment: 'JSON array of consulting types for step 3a' },
      { name: 'budget_currency', type: 'NVARCHAR(10)', comment: 'Currency for budget (CAD, USD, etc.)' },
      { name: 'budget_amount', type: 'FLOAT', comment: 'Budget amount for step 3a' },
      { name: 'budget_type', type: 'NVARCHAR(50)', comment: 'Budget type (hourly, fixed, retainer)' },
      { name: 'communication_preferences', type: 'NVARCHAR(MAX)', comment: 'JSON array of communication preferences' },
      { name: 'reporting_frequency', type: 'NVARCHAR(50)', comment: 'Reporting frequency for step 3b' },
      { name: 'custom_reporting_schedule', type: 'NVARCHAR(500)', comment: 'Custom reporting schedule if applicable' },
      { name: 'nda_required', type: 'BIT', comment: 'Whether NDA is required by default' },
      { name: 'nda_template', type: 'NVARCHAR(MAX)', comment: 'Default NDA template text' },
      { name: 'contract_template', type: 'NVARCHAR(MAX)', comment: 'Default contract template text' },
      { name: 'notification_preferences', type: 'NVARCHAR(MAX)', comment: 'JSON object of notification preferences' }
    ];

    // Add each field if it doesn't exist
    for (const field of fieldsToAdd) {
      try {
        await sequelize.query(`ALTER TABLE organization_profiles ADD ${field.name} ${field.type}`);
        console.log(`Successfully added field: ${field.name}`);
      } catch (error) {
        if (error.message.includes('column name') && error.message.includes('already exists')) {
          console.log(`Field ${field.name} already exists`);
        } else {
          console.error(`Error adding field ${field.name}:`, error.message);
        }
      }
    }
    
    // Find existing organization
    const organization = await OrganizationProfile.findOne({
      where: { company_name: 'TechCorp Solutions Inc.' }
    });
    
    if (organization) {
      // Create dummy data for Step 3a
      const step3aData = {
        consulting_types_3a: JSON.stringify([
          'Vocational Evaluation',
          'Career Counselling', 
          'Return to Work Planning',
          'Disability Management'
        ]),
        budget_currency: 'CAD',
        budget_amount: 5000,
        budget_type: 'fixed',
        // Update existing fields that are used for step 3a
        engagement_duration: 'medium',
        work_mode_preferences: JSON.stringify(['remote', 'hybrid']),
        required_expertise_level: 'intermediate'
      };

      // Create dummy data for Step 3b  
      const step3bData = {
        communication_preferences: JSON.stringify(['email', 'phone', 'platform']),
        reporting_frequency: 'bi-weekly',
        custom_reporting_schedule: null,
        nda_required: true,
        nda_template: 'This Non-Disclosure Agreement (NDA) is entered into between TechCorp Solutions Inc. and the Consultant. The Consultant agrees to maintain confidentiality of all proprietary information, client data, and business processes disclosed during the engagement.',
        contract_template: 'CONSULTING AGREEMENT\n\nThis agreement is between TechCorp Solutions Inc. and the selected consultant. Terms include: deliverables, timeline, payment schedule, and termination clauses. All work products remain property of TechCorp Solutions Inc.',
        notification_preferences: JSON.stringify({
          newApplications: true,
          consultantMessages: true,
          projectUpdates: true,
          paymentReminders: false,
          systemAlerts: true
        })
      };

      // Combine all updates
      const updateData = { ...step3aData, ...step3bData };
      
      console.log('Updating organization with Step 3 data...');
      
      // Update the organization with step 3 data
      const [updatedRowsCount] = await OrganizationProfile.update(updateData, {
        where: { id: organization.id }
      });
      
      console.log('Updated rows:', updatedRowsCount);
      console.log('Successfully added dummy Step 3 data to organization:', organization.company_name);
      
      // Verify the update
      const updatedOrg = await OrganizationProfile.findByPk(organization.id, {
        attributes: [
          'consulting_types_3a', 'budget_currency', 'budget_amount', 'budget_type',
          'communication_preferences', 'reporting_frequency', 'nda_required'
        ]
      });
      
      if (updatedOrg) {
        console.log('Verification: Step 3 data saved successfully');
        console.log('Sample fields:');
        console.log('  - consulting_types_3a:', updatedOrg.consulting_types_3a ? JSON.parse(updatedOrg.consulting_types_3a).length + ' types' : 'null');
        console.log('  - budget_currency:', updatedOrg.budget_currency);
        console.log('  - budget_amount:', updatedOrg.budget_amount);
        console.log('  - communication_preferences:', updatedOrg.communication_preferences ? JSON.parse(updatedOrg.communication_preferences).length + ' methods' : 'null');
        console.log('  - nda_required:', updatedOrg.nda_required);
      } else {
        console.log('Verification: Could not verify step 3 data');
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

addStep3FieldsAndData();

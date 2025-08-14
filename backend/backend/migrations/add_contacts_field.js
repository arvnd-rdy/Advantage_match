const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('organization_profiles', 'contacts', {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'JSON array of organization contacts'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('organization_profiles', 'contacts');
  }
};

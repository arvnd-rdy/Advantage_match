const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Document = sequelize.define(
  'Document',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    document_type: DataTypes.STRING,
    file_name: DataTypes.STRING,
    file_path: DataTypes.STRING,
    file_size: DataTypes.INTEGER,
    mime_type: DataTypes.STRING,
    is_verified: DataTypes.BOOLEAN,
    uploaded_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    verified_at: DataTypes.DATE,
  },
  {
    tableName: 'documents',
    timestamps: false,
  }
);

module.exports = Document;

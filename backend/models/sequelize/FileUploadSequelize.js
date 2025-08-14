const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const FileUpload = sequelize.define(
  'FileUpload',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    filename: { type: DataTypes.STRING, allowNull: false },
    original_name: { type: DataTypes.STRING, allowNull: false },
    file_path: { type: DataTypes.STRING, allowNull: false },
    file_url: DataTypes.STRING,
    file_size: { type: DataTypes.INTEGER, allowNull: false }, // in bytes
    mime_type: { type: DataTypes.STRING, allowNull: false },
    file_extension: DataTypes.STRING,
    file_category: { 
      type: DataTypes.ENUM('document', 'image', 'video', 'audio', 'archive', 'other'), 
      defaultValue: 'document' 
    },
    related_to: DataTypes.STRING, // 'contract', 'message', 'profile', 'invoice', 'milestone', 'portfolio', etc.
    related_id: DataTypes.INTEGER,
    upload_context: DataTypes.STRING, // Additional context about where the file was uploaded
    is_public: { type: DataTypes.BOOLEAN, defaultValue: false },
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    is_processed: { type: DataTypes.BOOLEAN, defaultValue: true },
    processing_status: { 
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'), 
      defaultValue: 'completed' 
    },
    processing_error: DataTypes.TEXT,
    thumbnail_url: DataTypes.STRING,
    preview_url: DataTypes.STRING,
    download_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    last_accessed: DataTypes.DATE,
    expires_at: DataTypes.DATE,
    encryption_key: DataTypes.STRING,
    is_encrypted: { type: DataTypes.BOOLEAN, defaultValue: false },
    virus_scan_status: { 
      type: DataTypes.ENUM('pending', 'clean', 'infected', 'failed'), 
      defaultValue: 'pending' 
    },
    virus_scan_date: DataTypes.DATE,
    checksum: DataTypes.STRING, // MD5 or SHA256 hash
    metadata: DataTypes.TEXT, // JSON string for additional file metadata
    tags: DataTypes.TEXT, // JSON array of tags
    description: DataTypes.TEXT,
    alt_text: DataTypes.STRING, // For accessibility
    storage_provider: { 
      type: DataTypes.STRING, 
      defaultValue: 'local' 
    }, // 'local', 's3', 'gcs', 'azure'
    storage_path: DataTypes.STRING,
    storage_bucket: DataTypes.STRING,
    cdn_url: DataTypes.STRING,
    version: { type: DataTypes.INTEGER, defaultValue: 1 },
    parent_file_id: DataTypes.INTEGER, // For file versioning
    is_deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
    deleted_at: DataTypes.DATE,
    deleted_by: DataTypes.INTEGER,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'file_uploads',
    timestamps: false,
    indexes: [
      {
        fields: ['user_id']
      },
      {
        fields: ['related_to', 'related_id']
      },
      {
        fields: ['file_category']
      },
      {
        fields: ['is_active']
      },
      {
        fields: ['is_public']
      },
      {
        fields: ['mime_type']
      },
      {
        fields: ['created_at']
      },
      {
        fields: ['filename']
      },
      {
        fields: ['checksum']
      },
      {
        fields: ['parent_file_id']
      }
    ]
  }
);

module.exports = FileUpload;
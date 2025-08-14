const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Meeting = sequelize.define(
  'Meeting',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    meeting_id: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `MTG-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    contract_id: DataTypes.INTEGER,
    consulting_request_id: DataTypes.INTEGER,
    created_by: DataTypes.INTEGER,
    title: { type: DataTypes.STRING, allowNull: false },
    description: DataTypes.TEXT,
    agenda: DataTypes.TEXT,
    meeting_type: { 
      type: DataTypes.ENUM('consultation', 'interview', 'kickoff', 'review', 'demo', 'planning', 'retrospective', 'other'), 
      defaultValue: 'consultation' 
    },
    format: { 
      type: DataTypes.ENUM('video', 'audio', 'in_person', 'phone'), 
      defaultValue: 'video' 
    },
    scheduled_date: { type: DataTypes.DATEONLY, allowNull: false },
    start_time: { type: DataTypes.TIME, allowNull: false },
    end_time: { type: DataTypes.TIME, allowNull: false },
    duration_minutes: DataTypes.INTEGER,
    timezone: { type: DataTypes.STRING, defaultValue: 'UTC' },
    status: { 
      type: DataTypes.ENUM('pending', 'scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show', 'rescheduled'), 
      defaultValue: 'pending' 
    },
    location: DataTypes.STRING,
    meeting_url: DataTypes.STRING, // Zoom, Meet, Teams link
    meeting_password: DataTypes.STRING,
    phone_number: DataTypes.STRING,
    access_code: DataTypes.STRING,
    room_number: DataTypes.STRING,
    address: DataTypes.TEXT,
    is_recurring: { type: DataTypes.BOOLEAN, defaultValue: false },
    recurrence_pattern: DataTypes.STRING, // 'daily', 'weekly', 'monthly'
    recurrence_end_date: DataTypes.DATE,
    parent_meeting_id: DataTypes.INTEGER,
    attendees: DataTypes.TEXT, // JSON array of attendee objects
    required_attendees: DataTypes.TEXT, // JSON array of required attendee IDs
    optional_attendees: DataTypes.TEXT, // JSON array of optional attendee IDs
    max_attendees: DataTypes.INTEGER,
    is_public: { type: DataTypes.BOOLEAN, defaultValue: false },
    requires_approval: { type: DataTypes.BOOLEAN, defaultValue: false },
    preparation_notes: DataTypes.TEXT,
    materials_needed: DataTypes.TEXT,
    pre_meeting_checklist: DataTypes.TEXT, // JSON array
    post_meeting_checklist: DataTypes.TEXT, // JSON array
    recording_enabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    recording_url: DataTypes.STRING,
    recording_password: DataTypes.STRING,
    transcript_url: DataTypes.STRING,
    meeting_notes: DataTypes.TEXT,
    action_items: DataTypes.TEXT, // JSON array of action items
    decisions_made: DataTypes.TEXT,
    next_steps: DataTypes.TEXT,
    follow_up_required: { type: DataTypes.BOOLEAN, defaultValue: false },
    follow_up_date: DataTypes.DATE,
    rating: DataTypes.INTEGER, // 1-5 rating
    feedback: DataTypes.TEXT,
    consultant_attended: { type: DataTypes.BOOLEAN, defaultValue: false },
    organization_attended: { type: DataTypes.BOOLEAN, defaultValue: false },
    consultant_join_time: DataTypes.DATE,
    consultant_leave_time: DataTypes.DATE,
    organization_join_time: DataTypes.DATE,
    organization_leave_time: DataTypes.DATE,
    actual_duration: DataTypes.INTEGER, // in minutes
    is_billable: { type: DataTypes.BOOLEAN, defaultValue: true },
    hourly_rate: DataTypes.FLOAT,
    total_cost: DataTypes.FLOAT,
    invoiced: { type: DataTypes.BOOLEAN, defaultValue: false },
    invoice_id: DataTypes.INTEGER,
    reminder_sent: { type: DataTypes.BOOLEAN, defaultValue: false },
    reminder_24h_sent: { type: DataTypes.BOOLEAN, defaultValue: false },
    reminder_1h_sent: { type: DataTypes.BOOLEAN, defaultValue: false },
    calendar_event_id: DataTypes.STRING,
    external_calendar_sync: { type: DataTypes.BOOLEAN, defaultValue: false },
    cancellation_reason: DataTypes.TEXT,
    cancelled_by: DataTypes.INTEGER,
    cancelled_at: DataTypes.DATE,
    rescheduled_from: DataTypes.INTEGER, // Original meeting ID
    rescheduled_to: DataTypes.INTEGER, // New meeting ID
    no_show_reason: DataTypes.TEXT,
    technical_issues: DataTypes.TEXT,
    attachments: DataTypes.TEXT, // JSON array of file URLs
    chat_log: DataTypes.TEXT, // Meeting chat if applicable
    metadata: DataTypes.TEXT, // JSON object for additional data
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'meetings',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['start_time']
      },
      {
        fields: ['status']
      },
      {
        fields: ['meeting_type']
      },
      {
        fields: ['contract_id']
      },
      {
        fields: ['created_by']
      },
      {
        fields: ['meeting_id'],
        unique: true
      },
      {
        fields: ['is_recurring']
      },
      {
        fields: ['parent_meeting_id']
      }
    ]
  }
);

module.exports = Meeting;
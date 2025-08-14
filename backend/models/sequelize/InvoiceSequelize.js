const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Invoice = sequelize.define(
  'Invoice',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    invoice_number: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `INV-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    },
    contract_id: { type: DataTypes.INTEGER, allowNull: false },
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    milestone_id: DataTypes.INTEGER,
    invoice_type: { 
      type: DataTypes.ENUM('hourly', 'fixed', 'milestone', 'expense', 'recurring'), 
      defaultValue: 'hourly' 
    },
    amount: { type: DataTypes.FLOAT, allowNull: false },
    subtotal: DataTypes.FLOAT,
    tax_amount: DataTypes.FLOAT,
    tax_rate: DataTypes.FLOAT,
    discount_amount: DataTypes.FLOAT,
    discount_percentage: DataTypes.FLOAT,
    total_amount: { type: DataTypes.FLOAT, allowNull: false },
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    hours_worked: DataTypes.FLOAT,
    hourly_rate: DataTypes.FLOAT,
    billing_period_start: DataTypes.DATE,
    billing_period_end: DataTypes.DATE,
    description: DataTypes.TEXT,
    line_items: DataTypes.TEXT, // JSON string for detailed breakdown
    expenses: DataTypes.TEXT, // JSON string for expense items
    notes: DataTypes.TEXT,
    terms_and_conditions: DataTypes.TEXT,
    issue_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    due_date: DataTypes.DATE,
    payment_terms_days: { type: DataTypes.INTEGER, defaultValue: 30 },
    status: { 
      type: DataTypes.ENUM('draft', 'sent', 'viewed', 'paid', 'partially_paid', 'overdue', 'cancelled', 'disputed'), 
      defaultValue: 'draft' 
    },
    payment_status: { 
      type: DataTypes.ENUM('unpaid', 'partial', 'paid', 'refunded'), 
      defaultValue: 'unpaid' 
    },
    payment_method: DataTypes.STRING,
    payment_reference: DataTypes.STRING,
    paid_amount: { type: DataTypes.FLOAT, defaultValue: 0 },
    paid_at: DataTypes.DATE,
    last_payment_date: DataTypes.DATE,
    overdue_fees: DataTypes.FLOAT,
    late_fee_rate: DataTypes.FLOAT,
    stripe_invoice_id: DataTypes.STRING,
    stripe_payment_intent_id: DataTypes.STRING,
    stripe_charge_id: DataTypes.STRING,
    pdf_url: DataTypes.STRING,
    sent_at: DataTypes.DATE,
    viewed_at: DataTypes.DATE,
    reminder_sent_count: { type: DataTypes.INTEGER, defaultValue: 0 },
    last_reminder_sent: DataTypes.DATE,
    is_recurring: { type: DataTypes.BOOLEAN, defaultValue: false },
    recurring_frequency: DataTypes.STRING, // 'weekly', 'monthly', 'quarterly'
    next_recurring_date: DataTypes.DATE,
    parent_invoice_id: DataTypes.INTEGER,
    created_by: DataTypes.INTEGER,
    approved_by: DataTypes.INTEGER,
    approved_at: DataTypes.DATE,
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'invoices',
    timestamps: false,
    indexes: [
      {
        fields: ['consultant_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['contract_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_status']
      },
      {
        fields: ['due_date']
      },
      {
        fields: ['invoice_number'],
        unique: true
      },
      {
        fields: ['issue_date']
      }
    ]
  }
);

module.exports = Invoice;
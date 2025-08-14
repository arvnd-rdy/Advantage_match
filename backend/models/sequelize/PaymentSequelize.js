const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const Payment = sequelize.define(
  'Payment',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    payment_reference: { 
      type: DataTypes.STRING, 
      unique: true,
      defaultValue: () => `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
    },
    invoice_id: { type: DataTypes.INTEGER, allowNull: false },
    contract_id: DataTypes.INTEGER,
    consultant_id: { type: DataTypes.INTEGER, allowNull: false },
    organization_id: { type: DataTypes.INTEGER, allowNull: false },
    payer_id: DataTypes.INTEGER, // Who made the payment
    recipient_id: DataTypes.INTEGER, // Who receives the payment
    amount: { type: DataTypes.FLOAT, allowNull: false },
    currency: { type: DataTypes.STRING, defaultValue: 'USD' },
    exchange_rate: DataTypes.FLOAT,
    amount_in_base_currency: DataTypes.FLOAT,
    payment_method: { 
      type: DataTypes.ENUM('credit_card', 'debit_card', 'bank_transfer', 'paypal', 'stripe', 'wire', 'check', 'cash', 'crypto'), 
      allowNull: false 
    },
    payment_provider: DataTypes.STRING, // 'stripe', 'paypal', 'square', etc.
    transaction_id: DataTypes.STRING, // External transaction ID
    stripe_payment_intent_id: DataTypes.STRING,
    stripe_charge_id: DataTypes.STRING,
    paypal_transaction_id: DataTypes.STRING,
    bank_reference: DataTypes.STRING,
    check_number: DataTypes.STRING,
    status: { 
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'disputed', 'chargeback'), 
      defaultValue: 'pending' 
    },
    payment_date: DataTypes.DATE,
    processing_date: DataTypes.DATE,
    completion_date: DataTypes.DATE,
    failure_reason: DataTypes.TEXT,
    failure_code: DataTypes.STRING,
    refund_amount: DataTypes.FLOAT,
    refund_date: DataTypes.DATE,
    refund_reason: DataTypes.TEXT,
    dispute_amount: DataTypes.FLOAT,
    dispute_date: DataTypes.DATE,
    dispute_reason: DataTypes.TEXT,
    dispute_resolution: DataTypes.TEXT,
    chargeback_amount: DataTypes.FLOAT,
    chargeback_date: DataTypes.DATE,
    chargeback_reason: DataTypes.TEXT,
    fees: DataTypes.FLOAT, // Processing fees
    net_amount: DataTypes.FLOAT, // Amount after fees
    tax_amount: DataTypes.FLOAT,
    tip_amount: DataTypes.FLOAT,
    late_fee: DataTypes.FLOAT,
    discount_amount: DataTypes.FLOAT,
    payment_description: DataTypes.TEXT,
    internal_notes: DataTypes.TEXT,
    customer_notes: DataTypes.TEXT,
    receipt_url: DataTypes.STRING,
    receipt_email_sent: { type: DataTypes.BOOLEAN, defaultValue: false },
    receipt_sent_at: DataTypes.DATE,
    is_recurring: { type: DataTypes.BOOLEAN, defaultValue: false },
    recurring_frequency: DataTypes.STRING,
    next_payment_date: DataTypes.DATE,
    attempt_count: { type: DataTypes.INTEGER, defaultValue: 1 },
    max_attempts: { type: DataTypes.INTEGER, defaultValue: 3 },
    retry_date: DataTypes.DATE,
    is_test: { type: DataTypes.BOOLEAN, defaultValue: false },
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.STRING,
    risk_score: DataTypes.INTEGER,
    fraud_status: { 
      type: DataTypes.ENUM('safe', 'review', 'blocked'), 
      defaultValue: 'safe' 
    },
    authorization_code: DataTypes.STRING,
    card_last_four: DataTypes.STRING,
    card_brand: DataTypes.STRING,
    card_country: DataTypes.STRING,
    billing_address: DataTypes.TEXT, // JSON object
    metadata: DataTypes.TEXT, // JSON object for additional data
    webhook_received: { type: DataTypes.BOOLEAN, defaultValue: false },
    webhook_processed: { type: DataTypes.BOOLEAN, defaultValue: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: 'payments',
    timestamps: false,
    indexes: [
      {
        fields: ['invoice_id']
      },
      {
        fields: ['consultant_id']
      },
      {
        fields: ['organization_id']
      },
      {
        fields: ['status']
      },
      {
        fields: ['payment_date']
      },
      {
        fields: ['payment_method']
      },
      {
        fields: ['payment_reference'],
        unique: true
      },
      {
        fields: ['transaction_id']
      },
      {
        fields: ['stripe_payment_intent_id']
      },
      {
        fields: ['contract_id']
      }
    ]
  }
);

module.exports = Payment;
import mongoose from 'mongoose';

export const SUBSCRIPTION_CATEGORIES = [
  'Entertainment',
  'Productivity',
  'Cloud & Dev',
  'Utilities',
  'Health & Fitness',
  'Other',
];

export const BILLING_CYCLES = ['monthly', 'yearly'];
export const SUBSCRIPTION_STATUSES = ['active', 'paused', 'cancelled'];

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subscription name is required.'],
      trim: true,
      minlength: [2, 'Subscription name must be at least 2 characters.'],
      maxlength: [80, 'Subscription name cannot exceed 80 characters.'],
    },
    provider: {
      type: String,
      trim: true,
      maxlength: [80, 'Provider name cannot exceed 80 characters.'],
      default: '',
    },
    category: {
      type: String,
      enum: {
        values: SUBSCRIPTION_CATEGORIES,
        message: 'Category must be one of the supported categories.',
      },
      default: 'Other',
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [1, 'Amount must be at least 1.'],
      max: [10000000, 'Amount exceeds the allowed limit.'],
    },
    billingCycle: {
      type: String,
      enum: {
        values: BILLING_CYCLES,
        message: 'Billing cycle must be either monthly or yearly.',
      },
      required: [true, 'Billing cycle is required.'],
    },
    nextRenewalDate: {
      type: Date,
      required: [true, 'Next renewal date is required.'],
    },
    status: {
      type: String,
      enum: {
        values: SUBSCRIPTION_STATUSES,
        message: 'Status must be active, paused, or cancelled.',
      },
      default: 'active',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters.'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ status: 1, nextRenewalDate: 1 });

export const Subscription = mongoose.model('Subscription', subscriptionSchema);

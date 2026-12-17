import {
  BILLING_CYCLES,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from '../models/Subscription.js';

/**
 * Validates create/update subscription request bodies before reaching controllers.
 */
export function validateSubscriptionPayload(req, res, next) {
  const {
    name,
    provider,
    category,
    amount,
    billingCycle,
    nextRenewalDate,
    status,
    notes,
  } = req.body;

  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    errors.push({
      field: 'name',
      message: 'Subscription name must be between 2 and 80 characters.',
    });
  }

  if (provider !== undefined && (typeof provider !== 'string' || provider.trim().length > 80)) {
    errors.push({
      field: 'provider',
      message: 'Provider cannot exceed 80 characters.',
    });
  }

  if (category !== undefined && !SUBSCRIPTION_CATEGORIES.includes(category)) {
    errors.push({
      field: 'category',
      message: `Category must be one of: ${SUBSCRIPTION_CATEGORIES.join(', ')}.`,
    });
  }

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount < 1 || parsedAmount > 10000000) {
    errors.push({
      field: 'amount',
      message: 'Amount must be a number between 1 and 10,000,000.',
    });
  }

  if (!BILLING_CYCLES.includes(billingCycle)) {
    errors.push({
      field: 'billingCycle',
      message: `Billing cycle must be one of: ${BILLING_CYCLES.join(', ')}.`,
    });
  }

  const parsedDate = new Date(nextRenewalDate);
  if (!nextRenewalDate || Number.isNaN(parsedDate.getTime())) {
    errors.push({
      field: 'nextRenewalDate',
      message: 'A valid next renewal date is required.',
    });
  }

  if (status !== undefined && !SUBSCRIPTION_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${SUBSCRIPTION_STATUSES.join(', ')}.`,
    });
  }

  if (notes !== undefined && (typeof notes !== 'string' || notes.trim().length > 300)) {
    errors.push({
      field: 'notes',
      message: 'Notes cannot exceed 300 characters.',
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: errors[0].message,
      details: errors,
    });
  }

  req.validatedSubscription = {
    name: name.trim(),
    provider: typeof provider === 'string' ? provider.trim() : '',
    category: category ?? 'Other',
    amount: Math.round((parsedAmount + Number.EPSILON) * 100) / 100,
    billingCycle,
    nextRenewalDate: parsedDate,
    status: status ?? 'active',
    notes: typeof notes === 'string' ? notes.trim() : '',
  };

  return next();
}

/**
 * Validates PATCH status updates.
 */
export function validateStatusPayload(req, res, next) {
  const { status } = req.body;
  if (!SUBSCRIPTION_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `Status must be one of: ${SUBSCRIPTION_STATUSES.join(', ')}.`,
      details: [{ field: 'status', message: 'Invalid subscription status.' }],
    });
  }
  return next();
}

import {
  Subscription,
  SUBSCRIPTION_CATEGORIES,
  SUBSCRIPTION_STATUSES,
} from '../models/Subscription.js';
import { computeSummary } from '../utils/spendUtils.js';

const SORT_OPTIONS = {
  renewal: { nextRenewalDate: 1 },
  amount: { amount: -1 },
  newest: { createdAt: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/subscriptions
 * Lists subscriptions with optional status, category, search, and sort query params.
 */
export async function listSubscriptions(req, res, next) {
  try {
    const { status, category, search, sort = 'renewal' } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      if (!SUBSCRIPTION_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status filter.' });
      }
      filter.status = status;
    }

    if (category && category !== 'all') {
      if (!SUBSCRIPTION_CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Invalid category filter.' });
      }
      filter.category = category;
    }

    if (typeof search === 'string' && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: pattern }, { provider: pattern }, { notes: pattern }];
    }

    const sortOrder = SORT_OPTIONS[sort] || SORT_OPTIONS.renewal;
    const subscriptions = await Subscription.find(filter).sort(sortOrder).lean();

    return res.json({ data: subscriptions });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/subscriptions/summary
 * Computes monthly/yearly spend, category breakdown, and upcoming renewals.
 */
export async function getSubscriptionSummary(_req, res, next) {
  try {
    const subscriptions = await Subscription.find().lean();
    const summary = computeSummary(subscriptions);
    return res.json({ data: summary });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/subscriptions/:id
 */
export async function getSubscriptionById(req, res, next) {
  try {
    const subscription = await Subscription.findById(req.params.id).lean();
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }
    return res.json({ data: subscription });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/subscriptions
 */
export async function createSubscription(req, res, next) {
  try {
    const created = await Subscription.create(req.validatedSubscription);
    return res.status(201).json({ data: created });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/subscriptions/:id
 */
export async function updateSubscription(req, res, next) {
  try {
    const updated = await Subscription.findByIdAndUpdate(
      req.params.id,
      req.validatedSubscription,
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }
    return res.json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/subscriptions/:id/status
 */
export async function updateSubscriptionStatus(req, res, next) {
  try {
    const updated = await Subscription.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }
    return res.json({ data: updated });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/subscriptions/:id
 */
export async function deleteSubscription(req, res, next) {
  try {
    const deleted = await Subscription.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Subscription not found.' });
    }
    return res.json({ message: 'Subscription deleted.', data: deleted });
  } catch (err) {
    return next(err);
  }
}

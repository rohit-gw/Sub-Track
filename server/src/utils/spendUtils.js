const MS_PER_DAY = 1000 * 60 * 60 * 24;

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Normalizes a subscription's recurring amount into an equivalent monthly spend.
 */
export function toMonthlyCost(amount, billingCycle) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return 0;
  }
  return billingCycle === 'yearly'
    ? roundCurrency(numericAmount / 12)
    : roundCurrency(numericAmount);
}

/**
 * Normalizes a subscription's recurring amount into an equivalent annual spend.
 */
export function toYearlyCost(amount, billingCycle) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return 0;
  }
  return billingCycle === 'monthly'
    ? roundCurrency(numericAmount * 12)
    : roundCurrency(numericAmount);
}

/**
 * Calculates whole calendar days between referenceDate (start of UTC day) and targetDate.
 */
export function daysUntilRenewal(nextRenewalDate, referenceDate = new Date()) {
  const target = new Date(nextRenewalDate);
  if (Number.isNaN(target.getTime())) {
    return null;
  }

  const refStart = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const targetStart = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate()
  );

  return Math.round((targetStart - refStart) / MS_PER_DAY);
}

/**
 * Computes dashboard totals, category spend breakdown, and upcoming renewals.
 */
export function computeSummary(subscriptions, referenceDate = new Date()) {
  const summary = {
    totalCount: subscriptions.length,
    activeCount: 0,
    pausedCount: 0,
    cancelledCount: 0,
    monthlySpend: 0,
    yearlySpend: 0,
    upcoming7Days: [],
    upcoming30DaysCount: 0,
    byCategory: {},
  };

  for (const sub of subscriptions) {
    if (sub.status === 'active') {
      summary.activeCount += 1;
      const monthly = toMonthlyCost(sub.amount, sub.billingCycle);
      const yearly = toYearlyCost(sub.amount, sub.billingCycle);
      summary.monthlySpend = roundCurrency(summary.monthlySpend + monthly);
      summary.yearlySpend = roundCurrency(summary.yearlySpend + yearly);

      const category = sub.category || 'Other';
      summary.byCategory[category] = roundCurrency(
        (summary.byCategory[category] || 0) + monthly
      );

      const daysLeft = daysUntilRenewal(sub.nextRenewalDate, referenceDate);
      if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 30) {
        summary.upcoming30DaysCount += 1;
        if (daysLeft <= 7) {
          summary.upcoming7Days.push({
            _id: sub._id,
            name: sub.name,
            amount: sub.amount,
            billingCycle: sub.billingCycle,
            nextRenewalDate: sub.nextRenewalDate,
            daysLeft,
          });
        }
      }
    } else if (sub.status === 'paused') {
      summary.pausedCount += 1;
    } else if (sub.status === 'cancelled') {
      summary.cancelledCount += 1;
    }
  }

  summary.upcoming7Days.sort((a, b) => a.daysLeft - b.daysLeft);
  return summary;
}

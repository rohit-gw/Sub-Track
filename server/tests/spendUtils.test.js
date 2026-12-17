import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSummary,
  daysUntilRenewal,
  toMonthlyCost,
  toYearlyCost,
} from '../src/utils/spendUtils.js';

test('toMonthlyCost normalizes monthly and yearly plans', () => {
  assert.equal(toMonthlyCost(500, 'monthly'), 500);
  assert.equal(toMonthlyCost(1200, 'yearly'), 100);
  assert.equal(toMonthlyCost(1000, 'yearly'), 83.33);
  assert.equal(toMonthlyCost(-50, 'monthly'), 0);
});

test('toYearlyCost normalizes monthly and yearly plans', () => {
  assert.equal(toYearlyCost(250, 'monthly'), 3000);
  assert.equal(toYearlyCost(4800, 'yearly'), 4800);
});

test('daysUntilRenewal counts calendar days in UTC', () => {
  const ref = new Date('2026-12-15T18:00:00.000Z');
  assert.equal(daysUntilRenewal('2026-12-15T01:00:00.000Z', ref), 0);
  assert.equal(daysUntilRenewal('2026-12-18T12:00:00.000Z', ref), 3);
  assert.equal(daysUntilRenewal('2026-12-14T12:00:00.000Z', ref), -1);
});

test('computeSummary aggregates only active subscriptions and sorts upcoming renewals', () => {
  const ref = new Date('2026-12-15T00:00:00.000Z');
  const sample = [
    {
      _id: '1',
      name: 'GitHub Copilot',
      category: 'Cloud & Dev',
      amount: 850,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-20T00:00:00.000Z',
      status: 'active',
    },
    {
      _id: '2',
      name: 'Notion Plus',
      category: 'Productivity',
      amount: 4800,
      billingCycle: 'yearly',
      nextRenewalDate: '2026-12-17T00:00:00.000Z',
      status: 'active',
    },
    {
      _id: '3',
      name: 'Paused Tool',
      category: 'Productivity',
      amount: 1000,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-16T00:00:00.000Z',
      status: 'paused',
    },
    {
      _id: '4',
      name: 'Cancelled App',
      category: 'Entertainment',
      amount: 500,
      billingCycle: 'monthly',
      nextRenewalDate: '2026-12-16T00:00:00.000Z',
      status: 'cancelled',
    },
  ];

  const summary = computeSummary(sample, ref);

  assert.equal(summary.totalCount, 4);
  assert.equal(summary.activeCount, 2);
  assert.equal(summary.pausedCount, 1);
  assert.equal(summary.cancelledCount, 1);
  assert.equal(summary.monthlySpend, 1250);
  assert.equal(summary.yearlySpend, 15000);
  assert.equal(summary.upcoming30DaysCount, 2);
  assert.equal(summary.upcoming7Days.length, 2);
  assert.equal(summary.upcoming7Days[0].name, 'Notion Plus');
  assert.equal(summary.upcoming7Days[0].daysLeft, 2);
  assert.equal(summary.upcoming7Days[1].name, 'GitHub Copilot');
  assert.equal(summary.upcoming7Days[1].daysLeft, 5);
  assert.deepEqual(summary.byCategory, {
    'Cloud & Dev': 850,
    Productivity: 400,
  });
});

import { formatINR } from '../constants/subscriptionOptions';

export function SummaryCards({ summary, budgetTarget, onBudgetChange, onBudgetClear }) {
  const monthlyBurn = summary?.monthlySpend ?? 0;
  const isOverBudget = budgetTarget !== null && monthlyBurn > budgetTarget;
  const targetDisplay = budgetTarget !== null ? formatINR(budgetTarget) : 'Not set';

  const cards = [
    {
      label: 'Monthly Burn',
      value: formatINR(monthlyBurn),
      hint: isOverBudget
        ? `Over target of ${formatINR(budgetTarget)}`
        : budgetTarget !== null
          ? `Within target of ${formatINR(budgetTarget)}`
          : 'Set a budget target below',
      accent: isOverBudget ? 'warning' : 'primary',
    },
    {
      label: 'Annualized Spend',
      value: formatINR(summary?.yearlySpend ?? 0),
      hint: 'Projected 12-month total',
      accent: 'neutral',
    },
    {
      label: 'Active Plans',
      value: summary?.activeCount ?? 0,
      hint: `${summary?.pausedCount ?? 0} paused · ${summary?.cancelledCount ?? 0} cancelled`,
      accent: 'success',
    },
    {
      label: 'Due in 7 Days',
      value: summary?.upcoming7Days?.length ?? 0,
      hint: `${summary?.upcoming30DaysCount ?? 0} renewing within 30 days`,
      accent: (summary?.upcoming7Days?.length ?? 0) > 0 ? 'warning' : 'neutral',
    },
    {
      label: 'Budget Target',
      value: targetDisplay,
      hint: budgetTarget !== null ? 'Click to remove' : 'Set a monthly budget',
      accent: budgetTarget !== null ? 'warning' : 'neutral',
    },
  ];

  return (
    <section className="summary-grid" aria-label="Spend summary">
      {cards.map((card) => (
        <article key={card.label} className={`summary-card summary-card--${card.accent}`}>
          <span className="summary-label">{card.label}</span>
          <strong className="summary-value">{card.value}</strong>
          <span className="summary-hint">{card.hint}</span>
        </article>
      ))}

      <div className="panel budget-panel">
        <div className="panel-header">
          <h2>Monthly Budget Target</h2>
        </div>
        {budgetTarget !== null ? (
          <div className="budget-target-row">
            <span>{formatINR(budgetTarget)}</span>
            <button type="button" className="btn btn--ghost btn-sm" onClick={onBudgetClear}>
              Clear
            </button>
          </div>
        ) : (
          <label htmlFor="budget-target-input">Target (₹/month)</label>
        )}
        <input
          id="budget-target-input"
          className="input"
          type="number"
          min="1"
          step="0.01"
          placeholder="e.g., 1500"
          value={budgetTarget !== null ? String(budgetTarget) : ''}
          onChange={onBudgetChange}
          disabled={budgetTarget !== null}
        />
      </div>

      {isOverBudget && (
        <div className="alert-error budget-alert" role="alert">
          <span>
            Monthly spend {formatINR(monthlyBurn)} exceeds your budget target of{' '}
            {formatINR(budgetTarget)} ({formatINR(monthlyBurn - budgetTarget)} over).
          </span>
        </div>
      )}
    </section>
  );
}

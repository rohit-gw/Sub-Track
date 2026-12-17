import { formatDate, formatINR } from '../constants/subscriptionOptions';

function getDaysBadgeLabel(daysLeft) {
  if (daysLeft === 0) return 'Today';
  if (daysLeft === 1) return 'Tomorrow';
  return `In ${daysLeft} days`;
}

export function UpcomingRenewals({ summary }) {
  const upcoming = summary?.upcoming7Days ?? [];
  const categoryEntries = Object.entries(summary?.byCategory ?? {}).sort(
    (a, b) => b[1] - a[1]
  );
  const totalMonthly = summary?.monthlySpend || 0;

  return (
    <section className="insights-grid" aria-label="Renewals and category breakdown">
      <div className="panel">
        <div className="panel-header">
          <h2>Upcoming Renewals (7 Days)</h2>
          <span className="pill-count">{upcoming.length}</span>
        </div>

        {upcoming.length === 0 ? (
          <p className="empty-hint">No active renewals due in the next 7 days.</p>
        ) : (
          <ul className="renewal-list">
            {upcoming.map((item) => (
              <li key={item._id} className="renewal-item">
                <div>
                  <strong>{item.name}</strong>
                  <span className="muted-line">
                    {formatDate(item.nextRenewalDate)} · {item.billingCycle}
                  </span>
                </div>
                <div className="renewal-right">
                  <strong>{formatINR(item.amount)}</strong>
                  <span className="badge badge--warning">{getDaysBadgeLabel(item.daysLeft)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Monthly Spend by Category</h2>
        </div>

        {categoryEntries.length === 0 ? (
          <p className="empty-hint">Add active subscriptions to see category distribution.</p>
        ) : (
          <ul className="category-list">
            {categoryEntries.map(([category, amount]) => {
              const percent = totalMonthly > 0 ? Math.round((amount / totalMonthly) * 100) : 0;
              return (
                <li key={category} className="category-item">
                  <div className="category-row">
                    <span>{category}</span>
                    <span>
                      {formatINR(amount)} <small>({percent}%)</small>
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

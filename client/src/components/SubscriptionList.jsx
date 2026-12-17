import { formatDate, formatINR } from '../constants/subscriptionOptions';

export function SubscriptionList({
  subscriptions,
  loading,
  onEdit,
  onStatusChange,
  onDelete,
}) {
  if (loading) {
    return <div className="panel empty-state">Loading subscriptions...</div>;
  }

  if (subscriptions.length === 0) {
    return (
      <div className="panel empty-state">
        <h3>No subscriptions match your filters</h3>
        <p>Add a new subscription or clear the active filters to view your plans.</p>
      </div>
    );
  }

  return (
    <section className="panel table-panel" aria-label="Subscriptions list">
      <div className="table-wrap">
        <table className="sub-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Category</th>
              <th>Cost</th>
              <th>Next Renewal</th>
              <th>Status</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => {
              const monthlyEquivalent =
                sub.billingCycle === 'yearly' ? sub.amount / 12 : sub.amount;

              return (
                <tr key={sub._id}>
                  <td>
                    <div className="service-cell">
                      <strong>{sub.name}</strong>
                      {(sub.provider || sub.notes) && (
                        <span className="muted-line">
                          {sub.provider}
                          {sub.provider && sub.notes ? ' · ' : ''}
                          {sub.notes}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="category-tag">{sub.category}</span>
                  </td>
                  <td>
                    <div className="cost-cell">
                      <strong>{formatINR(sub.amount)}</strong>
                      <span className="muted-line">
                        /{sub.billingCycle === 'yearly' ? 'yr' : 'mo'}
                        {sub.billingCycle === 'yearly'
                          ? ` (${formatINR(monthlyEquivalent)}/mo)`
                          : ''}
                      </span>
                    </div>
                  </td>
                  <td>{formatDate(sub.nextRenewalDate)}</td>
                  <td>
                    <span className={`badge badge--${sub.status}`}>{sub.status}</span>
                  </td>
                  <td className="align-right">
                    <div className="row-actions">
                      {sub.status === 'active' ? (
                        <button
                          type="button"
                          className="btn-sm"
                          onClick={() => onStatusChange(sub._id, 'paused')}
                        >
                          Pause
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn-sm"
                          onClick={() => onStatusChange(sub._id, 'active')}
                        >
                          Activate
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn-sm"
                        onClick={() => onEdit(sub)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-sm btn-sm--danger"
                        onClick={() => onDelete(sub)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

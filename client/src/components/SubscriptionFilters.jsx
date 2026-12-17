import { CATEGORIES, STATUS_OPTIONS } from '../constants/subscriptionOptions';

export function SubscriptionFilters({ filters, onChange }) {
  const handleField = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <section className="filters-bar" aria-label="Filter subscriptions">
      <div className="status-pills" role="group" aria-label="Status filter">
        {[{ value: 'all', label: 'All' }, ...STATUS_OPTIONS].map((option) => (
          <button
            key={option.value}
            type="button"
            className={`pill-btn ${filters.status === option.value ? 'is-active' : ''}`}
            onClick={() => handleField('status', option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="filters-controls">
        <input
          type="search"
          className="input"
          placeholder="Search name, provider, notes..."
          value={filters.search}
          onChange={(e) => handleField('search', e.target.value)}
          aria-label="Search subscriptions"
        />

        <select
          className="input"
          value={filters.category}
          onChange={(e) => handleField('category', e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          className="input"
          value={filters.sort}
          onChange={(e) => handleField('sort', e.target.value)}
          aria-label="Sort subscriptions"
        >
          <option value="renewal">Sort: Nearest Renewal</option>
          <option value="amount">Sort: Highest Amount</option>
          <option value="newest">Sort: Recently Added</option>
        </select>
      </div>
    </section>
  );
}

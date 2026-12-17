import { useCallback, useEffect, useState } from 'react';
import {
  createSubscription,
  deleteSubscription,
  fetchSubscriptions,
  fetchSummary,
  updateSubscription,
  updateSubscriptionStatus,
} from './services/api';
import { SummaryCards } from './components/SummaryCards';
import { UpcomingRenewals } from './components/UpcomingRenewals';
import { SubscriptionFilters } from './components/SubscriptionFilters';
import { SubscriptionList } from './components/SubscriptionList';
import { SubscriptionForm } from './components/SubscriptionForm';

const DEFAULT_FILTERS = {
  status: 'all',
  category: 'all',
  search: '',
  sort: 'renewal',
};

function getStoredBudgetTarget() {
  try {
    const stored = localStorage.getItem('subtrack:budgetTarget');
    return stored ? Number(stored) : null;
  } catch {
    return null;
  }
}

export function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [budgetTarget, setBudgetTarget] = useState(() => getStoredBudgetTarget());

  useEffect(() => {
    try {
      if (budgetTarget === null) {
        localStorage.removeItem('subtrack:budgetTarget');
      } else {
        localStorage.setItem('subtrack:budgetTarget', String(budgetTarget));
      }
    } catch {}
  }, [budgetTarget]);

  const loadDashboard = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const [listData, summaryData] = await Promise.all([
        fetchSubscriptions(activeFilters),
        fetchSummary(),
      ]);
      setSubscriptions(listData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || 'Unable to load subscriptions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(filters);
  }, [filters, loadDashboard]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError('');
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    setFormError('');
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    setFormError('');
    try {
      if (editingItem) {
        await updateSubscription(editingItem._id, payload);
      } else {
        await createSubscription(payload);
      }
      handleCloseForm();
      await loadDashboard(filters);
      return true;
    } catch (err) {
      setFormError(err.message || 'Failed to save subscription.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setError('');
    try {
      await updateSubscriptionStatus(id, nextStatus);
      await loadDashboard(filters);
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"? This action cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await deleteSubscription(item._id);
      await loadDashboard(filters);
    } catch (err) {
      setError(err.message || 'Failed to delete subscription.');
    }
  };

  const handleBudgetChange = (event) => {
    const raw = event.target.value;
    if (!raw) {
      setBudgetTarget(null);
      return;
    }
    const value = Number(raw);
    if (Number.isFinite(value) && value > 0) {
      setBudgetTarget(value);
    }
  };

  const handleBudgetClear = () => {
    setBudgetTarget(null);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>SubTrack</h1>
          <p className="subtitle">Track recurring subscriptions, renewals, and monthly burn</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={handleOpenCreate}>
          + Add Subscription
        </button>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="icon-btn" onClick={() => setError('')}>
              ✕
            </button>
          </div>
        )}

        <SummaryCards
          summary={summary}
          budgetTarget={budgetTarget}
          onBudgetChange={handleBudgetChange}
          onBudgetClear={handleBudgetClear}
        />
        <UpcomingRenewals summary={summary} />
        <SubscriptionFilters filters={filters} onChange={setFilters} />
        <SubscriptionList
          subscriptions={subscriptions}
          loading={loading}
          onEdit={handleOpenEdit}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </main>

      {isFormOpen && (
        <SubscriptionForm
          editingItem={editingItem}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseForm}
          isSubmitting={isSubmitting}
          serverError={formError}
        />
      )}
    </div>
  );
}

export default App;

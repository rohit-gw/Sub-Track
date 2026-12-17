import { useEffect, useState } from 'react';
import {
  BILLING_CYCLES,
  CATEGORIES,
  STATUS_OPTIONS,
  toInputDateValue,
} from '../constants/subscriptionOptions';

const INITIAL_FORM = {
  name: '',
  provider: '',
  category: 'Cloud & Dev',
  amount: '',
  billingCycle: 'monthly',
  nextRenewalDate: toInputDateValue(),
  status: 'active',
  notes: '',
};

export function SubscriptionForm({
  editingItem,
  onSubmit,
  onCancel,
  isSubmitting,
  serverError = '',
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name || '',
        provider: editingItem.provider || '',
        category: editingItem.category || 'Other',
        amount: String(editingItem.amount ?? ''),
        billingCycle: editingItem.billingCycle || 'monthly',
        nextRenewalDate: toInputDateValue(editingItem.nextRenewalDate),
        status: editingItem.status || 'active',
        notes: editingItem.notes || '',
      });
    } else {
      setForm({ ...INITIAL_FORM, nextRenewalDate: toInputDateValue() });
    }
    setValidationError('');
  }, [editingItem]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError('');

    const trimmedName = form.name.trim();
    const numericAmount = Number(form.amount);

    if (trimmedName.length < 2) {
      setValidationError('Subscription name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 1) {
      setValidationError('Amount must be at least ₹1.');
      return;
    }
    if (!form.nextRenewalDate) {
      setValidationError('Please select a valid renewal date.');
      return;
    }

    const ok = await onSubmit({
      name: trimmedName,
      provider: form.provider.trim(),
      category: form.category,
      amount: numericAmount,
      billingCycle: form.billingCycle,
      nextRenewalDate: form.nextRenewalDate,
      status: form.status,
      notes: form.notes.trim(),
    });

    if (ok && !editingItem) {
      setForm({ ...INITIAL_FORM, nextRenewalDate: toInputDateValue() });
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sub-form-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="sub-form-title">
            {editingItem ? 'Edit Subscription' : 'Add Subscription'}
          </h2>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close form">
            ✕
          </button>
        </div>

        {(validationError || serverError) && (
          <div className="alert-error">{validationError || serverError}</div>
        )}

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <label className="field">
            <span>Service Name *</span>
            <input
              type="text"
              name="name"
              className="input"
              placeholder="e.g., GitHub Copilot Pro"
              value={form.name}
              onChange={handleChange}
              maxLength={80}
              required
            />
          </label>

          <label className="field">
            <span>Provider</span>
            <input
              type="text"
              name="provider"
              className="input"
              placeholder="e.g., GitHub"
              value={form.provider}
              onChange={handleChange}
              maxLength={80}
            />
          </label>

          <label className="field">
            <span>Category</span>
            <select name="category" className="input" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Amount (INR) *</span>
            <input
              type="number"
              name="amount"
              className="input"
              placeholder="e.g., 499"
              min="1"
              step="0.01"
              value={form.amount}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field">
            <span>Billing Cycle *</span>
            <select
              name="billingCycle"
              className="input"
              value={form.billingCycle}
              onChange={handleChange}
            >
              {BILLING_CYCLES.map((cycle) => (
                <option key={cycle.value} value={cycle.value}>
                  {cycle.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Next Renewal Date *</span>
            <input
              type="date"
              name="nextRenewalDate"
              className="input"
              value={form.nextRenewalDate}
              onChange={handleChange}
              required
            />
          </label>

          <label className="field field--full">
            <span>Status</span>
            <select name="status" className="input" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--full">
            <span>Notes</span>
            <textarea
              name="notes"
              className="input textarea"
              rows="2"
              placeholder="Optional plan details or cancellation reminders"
              value={form.notes}
              onChange={handleChange}
              maxLength={300}
            />
          </label>

          <div className="form-actions field--full">
            <button type="button" className="btn btn--ghost" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingItem ? 'Save Changes' : 'Add Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

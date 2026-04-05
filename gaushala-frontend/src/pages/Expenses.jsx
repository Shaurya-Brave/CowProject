import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

export default function Expenses() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
  });
  const [saving, setSaving] = useState(false);

  async function load() {
    setError('');
    try {
      const res = await api('/expenses');
      setItems(res.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const total = items.reduce((s, x) => s + (Number(x.amount) || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.type.trim() || form.amount === '') return;
    setSaving(true);
    try {
      await api('/expenses', {
        method: 'POST',
        body: {
          type: form.type.trim(),
          amount: Number(form.amount),
          date: form.date ? new Date(form.date).toISOString() : new Date().toISOString(),
          notes: form.notes.trim(),
        },
      });
      setForm({
        type: '',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        notes: '',
      });
      await load();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Expenses</h1>
        <p className="muted">Gaushala spending log · Total: ₹{total.toLocaleString()}</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {isAdmin && (
        <form className="panel form-inline-stack" onSubmit={handleSubmit}>
          <h3>Add expense</h3>
          <div className="form-grid">
            <label className="label">
              Type *
              <input
                className="input"
                placeholder="e.g. feed, vet, maintenance"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                required
              />
            </label>
            <label className="label">
              Amount (₹) *
              <input
                type="number"
                min={0}
                step="0.01"
                className="input"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                required
              />
            </label>
            <label className="label">
              Date
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </label>
          </div>
          <label className="label">
            Notes
            <input
              className="input"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Add expense'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="muted empty-pad">No expenses recorded.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {items.map((x) => (
                <tr key={x._id}>
                  <td>{formatDate(x.date)}</td>
                  <td>{x.type}</td>
                  <td>₹{Number(x.amount).toLocaleString()}</td>
                  <td className="muted">{x.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { formatDate } from '../utils/format';

export default function Dashboard() {
  const [cows, setCows] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [cRes, eRes] = await Promise.all([api('/cows'), api('/expenses')]);
        if (!cancelled) {
          setCows(cRes.data || []);
          setExpenses(eRes.data || []);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalExpenses = expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const recentCows = [...cows].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)).slice(0, 5);

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Dashboard</h1>
        <p className="muted">Overview of your Gaushala</p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Cows</span>
          <strong className="stat-value">{cows.length}</strong>
          <Link to="/cows" className="stat-link">
            View all →
          </Link>
        </div>
        <div className="stat-card">
          <span className="stat-label">Expense records</span>
          <strong className="stat-value">{expenses.length}</strong>
          <Link to="/expenses" className="stat-link">
            View expenses →
          </Link>
        </div>
        <div className="stat-card accent">
          <span className="stat-label">Total recorded expenses</span>
          <strong className="stat-value">₹{totalExpenses.toLocaleString()}</strong>
        </div>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Recently updated cows</h2>
          <Link to="/cows" className="btn btn-sm btn-secondary">
            All cows
          </Link>
        </div>
        {recentCows.length === 0 ? (
          <p className="muted empty-pad">No cows yet. Add one from the Cows page (admin).</p>
        ) : (
          <ul className="list-rows">
            {recentCows.map((c) => (
              <li key={c._id}>
                <Link to={`/cows/${c._id}`} className="list-row-link">
                  <span className="row-title">{c.name}</span>
                  <span className="row-meta">
                    {c.breed || '—'} · {c.healthStatus || '—'}
                  </span>
                  <span className="row-date">{formatDate(c.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

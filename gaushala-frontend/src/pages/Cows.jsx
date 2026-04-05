import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

export default function Cows() {
  const { isAdmin } = useAuth();
  const [cows, setCows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function load() {
    setError('');
    try {
      const res = await api('/cows');
      setCows(res.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete cow “${name}”? This cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await api(`/cows/${id}`, { method: 'DELETE' });
      setCows((prev) => prev.filter((c) => c._id !== id));
    } catch (e) {
      alert(e.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="page">
      <header className="page-header row">
        <div>
          <h1>Cows</h1>
          <p className="muted">All cattle in the Gaushala</p>
        </div>
        {isAdmin && (
          <Link to="/cows/new" className="btn btn-primary">
            Add cow
          </Link>
        )}
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : cows.length === 0 ? (
        <div className="empty-state">
          <p>No cows registered yet.</p>
          {isAdmin && (
            <Link to="/cows/new" className="btn btn-primary">
              Add your first cow
            </Link>
          )}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Breed</th>
                <th>Gender</th>
                <th>Health</th>
                <th>Milk (L)</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {cows.map((c) => (
                <tr key={c._id}>
                  <td>
                    <Link to={`/cows/${c._id}`} className="link-strong">
                      {c.name}
                    </Link>
                  </td>
                  <td>{c.breed || '—'}</td>
                  <td>{c.gender || '—'}</td>
                  <td>
                    <span className={`pill pill-${(c.healthStatus || '').toLowerCase().includes('health') ? 'ok' : 'warn'}`}>
                      {c.healthStatus || '—'}
                    </span>
                  </td>
                  <td>{c.milkProduction ?? '—'}</td>
                  <td className="muted">{formatDate(c.updatedAt)}</td>
                  <td className="actions">
                    <Link to={`/cows/${c._id}`} className="btn btn-sm btn-ghost">
                      View
                    </Link>
                    {isAdmin && (
                      <>
                        <Link to={`/cows/${c._id}/edit`} className="btn btn-sm btn-secondary">
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          disabled={deletingId === c._id}
                          onClick={() => handleDelete(c._id, c.name)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

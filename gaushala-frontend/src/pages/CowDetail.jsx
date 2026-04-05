import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatDateTime, toInputDateTimeLocal } from '../utils/format';

export default function CowDetail() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [cow, setCow] = useState(null);
  const [health, setHealth] = useState([]);
  const [feeding, setFeeding] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('details');

  const [hForm, setHForm] = useState({
    diagnosis: '',
    treatment: '',
    doctorName: '',
    date: toInputDateTimeLocal(new Date()),
  });
  const [fForm, setFForm] = useState({
    foodType: '',
    quantity: '',
    feedingTime: toInputDateTimeLocal(new Date()),
  });
  const [savingH, setSavingH] = useState(false);
  const [savingF, setSavingF] = useState(false);

  async function loadAll() {
    setError('');
    try {
      const [cRes, hRes, fRes] = await Promise.all([
        api(`/cows/${id}`),
        api(`/health/${id}`),
        api(`/feeding/${id}`),
      ]);
      setCow(cRes.data);
      setHealth(hRes.data || []);
      setFeeding(fRes.data || []);
    } catch (e) {
      setError(e.message);
      setCow(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [id]);

  async function submitHealth(e) {
    e.preventDefault();
    if (!hForm.diagnosis.trim()) return;
    setSavingH(true);
    try {
      await api('/health', {
        method: 'POST',
        body: {
          cow: id,
          diagnosis: hForm.diagnosis.trim(),
          treatment: hForm.treatment.trim(),
          doctorName: hForm.doctorName.trim(),
          date: hForm.date ? new Date(hForm.date).toISOString() : new Date().toISOString(),
        },
      });
      setHForm({
        diagnosis: '',
        treatment: '',
        doctorName: '',
        date: toInputDateTimeLocal(new Date()),
      });
      const hRes = await api(`/health/${id}`);
      setHealth(hRes.data || []);
      setTab('health');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingH(false);
    }
  }

  async function submitFeeding(e) {
    e.preventDefault();
    if (!fForm.foodType.trim() || fForm.quantity === '') return;
    setSavingF(true);
    try {
      await api('/feeding', {
        method: 'POST',
        body: {
          cow: id,
          foodType: fForm.foodType.trim(),
          quantity: Number(fForm.quantity),
          feedingTime: fForm.feedingTime
            ? new Date(fForm.feedingTime).toISOString()
            : new Date().toISOString(),
        },
      });
      setFForm({
        foodType: '',
        quantity: '',
        feedingTime: toInputDateTimeLocal(new Date()),
      });
      const fRes = await api(`/feeding/${id}`);
      setFeeding(fRes.data || []);
      setTab('feeding');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingF(false);
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (error && !cow) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <Link to="/cows" className="btn btn-secondary">
          Back to cows
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header row">
        <div>
          <Link to="/cows" className="back-link">
            ← Cows
          </Link>
          <h1>{cow.name}</h1>
          <p className="muted">
            {cow.breed || 'No breed'} · {cow.gender} · {cow.healthStatus || '—'}
          </p>
        </div>
        {isAdmin && (
          <Link to={`/cows/${id}/edit`} className="btn btn-secondary">
            Edit cow
          </Link>
        )}
      </header>

      <div className="tabs">
        <button type="button" className={tab === 'details' ? 'active' : ''} onClick={() => setTab('details')}>
          Details
        </button>
        <button type="button" className={tab === 'health' ? 'active' : ''} onClick={() => setTab('health')}>
          Health ({health.length})
        </button>
        <button type="button" className={tab === 'feeding' ? 'active' : ''} onClick={() => setTab('feeding')}>
          Feeding ({feeding.length})
        </button>
      </div>

      {tab === 'details' && (
        <div className="panel detail-grid">
          <div>
            <h3>Profile</h3>
            <dl className="dl">
              <dt>Age</dt>
              <dd>{cow.age ?? '—'}</dd>
              <dt>Date of arrival</dt>
              <dd>{formatDate(cow.dateOfArrival)}</dd>
              <dt>Milk production (L)</dt>
              <dd>{cow.milkProduction ?? '—'}</dd>
              <dt>Vaccination</dt>
              <dd>{cow.vaccinationStatus || '—'}</dd>
              <dt>Last checkup</dt>
              <dd>{formatDate(cow.lastCheckupDate)}</dd>
            </dl>
          </div>
          <div>
            <h3>Notes</h3>
            <p className="notes-block">{cow.notes || 'No notes.'}</p>
          </div>
        </div>
      )}

      {tab === 'health' && (
        <div className="stack">
          {isAdmin && (
            <form className="panel form-inline-stack" onSubmit={submitHealth}>
              <h3>Add health record</h3>
              <div className="form-grid">
                <label className="label">
                  Diagnosis *
                  <input
                    className="input"
                    value={hForm.diagnosis}
                    onChange={(e) => setHForm((h) => ({ ...h, diagnosis: e.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Treatment
                  <input
                    className="input"
                    value={hForm.treatment}
                    onChange={(e) => setHForm((h) => ({ ...h, treatment: e.target.value }))}
                  />
                </label>
                <label className="label">
                  Doctor
                  <input
                    className="input"
                    value={hForm.doctorName}
                    onChange={(e) => setHForm((h) => ({ ...h, doctorName: e.target.value }))}
                  />
                </label>
                <label className="label">
                  Date
                  <input
                    type="datetime-local"
                    className="input"
                    value={hForm.date}
                    onChange={(e) => setHForm((h) => ({ ...h, date: e.target.value }))}
                  />
                </label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingH}>
                {savingH ? 'Saving…' : 'Add record'}
              </button>
            </form>
          )}
          {health.length === 0 ? (
            <p className="muted empty-pad">No health records yet.</p>
          ) : (
            <ul className="card-list">
              {health.map((r) => (
                <li key={r._id} className="card-item">
                  <div className="card-item-head">
                    <strong>{r.diagnosis}</strong>
                    <span className="muted">{formatDateTime(r.date)}</span>
                  </div>
                  {r.treatment && <p>{r.treatment}</p>}
                  {r.doctorName && <p className="muted">Dr. {r.doctorName}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'feeding' && (
        <div className="stack">
          {isAdmin && (
            <form className="panel form-inline-stack" onSubmit={submitFeeding}>
              <h3>Log feeding</h3>
              <div className="form-grid">
                <label className="label">
                  Food type *
                  <input
                    className="input"
                    value={fForm.foodType}
                    onChange={(e) => setFForm((f) => ({ ...f, foodType: e.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Quantity *
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    className="input"
                    value={fForm.quantity}
                    onChange={(e) => setFForm((f) => ({ ...f, quantity: e.target.value }))}
                    required
                  />
                </label>
                <label className="label">
                  Feeding time
                  <input
                    type="datetime-local"
                    className="input"
                    value={fForm.feedingTime}
                    onChange={(e) => setFForm((f) => ({ ...f, feedingTime: e.target.value }))}
                  />
                </label>
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingF}>
                {savingF ? 'Saving…' : 'Add log'}
              </button>
            </form>
          )}
          {feeding.length === 0 ? (
            <p className="muted empty-pad">No feeding logs yet.</p>
          ) : (
            <ul className="card-list">
              {feeding.map((r) => (
                <li key={r._id} className="card-item">
                  <div className="card-item-head">
                    <strong>{r.foodType}</strong>
                    <span className="muted">{formatDateTime(r.feedingTime)}</span>
                  </div>
                  <p>Quantity: {r.quantity}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

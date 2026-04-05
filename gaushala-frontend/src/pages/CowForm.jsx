import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { toInputDate } from '../utils/format';

const empty = {
  name: '',
  breed: '',
  age: '',
  gender: 'unknown',
  dateOfArrival: '',
  healthStatus: 'healthy',
  milkProduction: '',
  vaccinationStatus: '',
  lastCheckupDate: '',
  notes: '',
};

export default function CowForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api(`/cows/${id}`);
        const c = res.data;
        if (cancelled || !c) return;
        setForm({
          name: c.name || '',
          breed: c.breed || '',
          age: c.age ?? '',
          gender: c.gender || 'unknown',
          dateOfArrival: toInputDate(c.dateOfArrival),
          healthStatus: c.healthStatus || 'healthy',
          milkProduction: c.milkProduction ?? '',
          vaccinationStatus: c.vaccinationStatus || '',
          lastCheckupDate: toInputDate(c.lastCheckupDate),
          notes: c.notes || '',
        });
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  if (!isAdmin) {
    return <Navigate to="/cows" replace />;
  }

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function buildPayload() {
    const payload = {
      name: form.name.trim(),
      breed: form.breed.trim(),
      gender: form.gender,
      healthStatus: form.healthStatus.trim(),
      vaccinationStatus: form.vaccinationStatus.trim(),
      notes: form.notes.trim(),
    };
    if (form.age !== '' && form.age != null) payload.age = Number(form.age);
    if (form.milkProduction !== '' && form.milkProduction != null) {
      payload.milkProduction = Number(form.milkProduction);
    }
    if (form.dateOfArrival) payload.dateOfArrival = new Date(form.dateOfArrival).toISOString();
    if (form.lastCheckupDate) payload.lastCheckupDate = new Date(form.lastCheckupDate).toISOString();
    return payload;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = buildPayload();
      if (isEdit) {
        await api(`/cows/${id}`, { method: 'PUT', body: payload });
        navigate(`/cows/${id}`, { replace: true });
      } else {
        const res = await api('/cows', { method: 'POST', body: payload });
        const newId = res.data?._id;
        navigate(newId ? `/cows/${newId}` : '/cows', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="page">
        <p className="muted">Loading cow…</p>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <header className="page-header">
        <Link to={isEdit ? `/cows/${id}` : '/cows'} className="back-link">
          ← Back
        </Link>
        <h1>{isEdit ? 'Edit cow' : 'New cow'}</h1>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form panel-form">
        <div className="form-grid">
          <label className="label">
            Name *
            <input className="input" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
          </label>
          <label className="label">
            Breed
            <input className="input" value={form.breed} onChange={(e) => setField('breed', e.target.value)} />
          </label>
          <label className="label">
            Age
            <input
              type="number"
              min={0}
              className="input"
              value={form.age}
              onChange={(e) => setField('age', e.target.value)}
            />
          </label>
          <label className="label">
            Gender
            <select className="input" value={form.gender} onChange={(e) => setField('gender', e.target.value)}>
              <option value="unknown">Unknown</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label className="label">
            Date of arrival
            <input
              type="date"
              className="input"
              value={form.dateOfArrival}
              onChange={(e) => setField('dateOfArrival', e.target.value)}
            />
          </label>
          <label className="label">
            Health status
            <input
              className="input"
              value={form.healthStatus}
              onChange={(e) => setField('healthStatus', e.target.value)}
            />
          </label>
          <label className="label">
            Milk production (L)
            <input
              type="number"
              min={0}
              step="0.1"
              className="input"
              value={form.milkProduction}
              onChange={(e) => setField('milkProduction', e.target.value)}
            />
          </label>
          <label className="label">
            Vaccination status
            <input
              className="input"
              value={form.vaccinationStatus}
              onChange={(e) => setField('vaccinationStatus', e.target.value)}
            />
          </label>
          <label className="label">
            Last checkup
            <input
              type="date"
              className="input"
              value={form.lastCheckupDate}
              onChange={(e) => setField('lastCheckupDate', e.target.value)}
            />
          </label>
        </div>
        <label className="label">
          Notes
          <textarea
            className="input textarea"
            rows={4}
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
          />
        </label>
        <div className="form-actions">
          <Link to={isEdit ? `/cows/${id}` : '/cows'} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create cow'}
          </button>
        </div>
      </form>
    </div>
  );
}

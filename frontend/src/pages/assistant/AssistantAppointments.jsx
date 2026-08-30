import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ patient_id: 1, doctor_id: 1, date_str: '', time_str: '10:00 AM', reason: '' });

  useEffect(() => {
    // Reuse patient appointments for all patients
    client.get('/api/patient/appointments?patient_code=CF-P1001')
      .then(res => {
        const all = [...(res.data.upcoming || []), ...(res.data.past || [])];
        setAppointments(all);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    try {
      await client.post('/api/patient/appointments/book', null, { params: form });
      setShowCreate(false);
      alert('Appointment booked and queue updated.');
    } catch (err) {
      console.error(err);
    }
  };

  const statusColor = (s) => {
    if (s === 'Upcoming') return '#00d4ff';
    if (s === 'Completed') return '#00e676';
    if (s === 'Cancelled') return '#f44336';
    return '#aaa';
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading appointments...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>📅 Appointment Management</h2>
            <p className="text-muted">Schedule, reschedule, and manage OPD appointments</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
            + Create Appointment
          </button>
        </div>

        {showCreate && (
          <div className="card" style={{ margin: '16px 0', border: '1px solid var(--accent-cyan)', background: 'rgba(0,212,255,0.05)' }}>
            <h3 style={{ marginBottom: '14px' }}>New Appointment</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="form-label">Date</label>
                <input className="form-control" type="date" value={form.date_str} onChange={e => setForm({ ...form, date_str: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Time</label>
                <input className="form-control" placeholder="10:30 AM" value={form.time_str} onChange={e => setForm({ ...form, time_str: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label className="form-label">Reason for Visit</label>
                <input className="form-control" placeholder="e.g. Follow-up consultation" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button className="btn btn-primary" onClick={handleCreate}>✓ Book Appointment</button>
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
          {appointments.map((apt, idx) => (
            <div key={idx} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="badge" style={{ background: `${statusColor(apt.status)}22`, color: statusColor(apt.status) }}>{apt.status}</span>
                  <strong>{apt.doctor}</strong>
                </div>
                <p style={{ marginTop: '6px' }}>📅 {apt.date} at {apt.time} &nbsp;•&nbsp; 🏥 {apt.hospital}</p>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>Reason: {apt.reason}</p>
              </div>
              {apt.status === 'Upcoming' && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => alert('Reschedule: Contact Doctor Desk')}>Reschedule</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssistantAppointments;

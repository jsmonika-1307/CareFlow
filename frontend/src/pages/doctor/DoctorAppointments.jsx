import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/patient/appointments?patient_code=CF-P1001')
      .then(res => {
        const all = [...(res.data.upcoming || []), ...(res.data.past || [])];
        setAppointments(all);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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
        <div className="card-header">
          <h2>📅 Doctor Consultations</h2>
          <p className="text-muted">Manage scheduled appointments and patient consults</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {appointments.map((apt, idx) => (
            <div key={idx} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="badge" style={{ background: `${statusColor(apt.status)}22`, color: statusColor(apt.status) }}>{apt.status}</span>
                  <strong>{apt.reason || 'OPD General Consultation'}</strong>
                </div>
                <p style={{ marginTop: '6px' }}>📅 {apt.date} at {apt.time} &nbsp;•&nbsp; 🏥 {apt.hospital}</p>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>Attending Doctor: <strong>{apt.doctor}</strong></p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {apt.status === 'Upcoming' && (
                  <button className="btn btn-primary btn-sm" onClick={() => alert('Consultation started.')}>
                    Start Consult
                  </button>
                )}
              </div>
            </div>
          ))}
          {appointments.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="text-muted">No appointments scheduled today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorAppointments;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';

export const DoctorQueue = () => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/assistant/dashboard')
      .then(res => setQueue(res.data?.queue || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (s) => {
    if (s === 'ready_for_doctor') return '#00e676';
    if (s === 'active') return '#00d4ff';
    if (s === 'assisted') return '#ff9800';
    if (s === 'waiting') return '#aaa';
    if (s === 'completed') return '#7c4dff';
    return '#aaa';
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading doctor queue...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>📋 Patient Queue</h2>
          <p className="text-muted">OPD patient arrival queue. Select "Review & Verify" to launch clinical workspace.</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {queue.map((item) => (
            <div key={item.id} className="card" style={{ borderLeft: `4px solid ${statusColor(item.status)}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-cyan">{item.token_number}</span>
                    <strong>{item.patient_name}</strong>
                    <span className="text-muted">• {item.age} yrs • ID: {item.patient_id}</span>
                    <span
                      className="badge"
                      style={{ background: `${statusColor(item.status)}22`, color: statusColor(item.status) }}
                    >
                      {item.status.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>
                  <p style={{ marginTop: '6px', color: '#aaa' }}>
                    Assigned Doctor: <strong>{item.doctor_name || 'Dr. Anitha Kumar'}</strong> &nbsp;•&nbsp; Est. Wait: {item.est_wait_min} mins
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div style={{ marginRight: '15px', textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Intake Progress</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{item.intake_progress}%</div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={item.status === 'completed'}
                    onClick={() => navigate(`/doctor/clinical-workspace?patient_id=1`)}
                  >
                    {item.status === 'completed' ? 'Verified ✓' : 'Review & Verify →'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorQueue;

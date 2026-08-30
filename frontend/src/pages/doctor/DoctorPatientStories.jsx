import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';

export const DoctorPatientStories = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/doctor/dashboard')
      .then(res => setPatients(res.data?.patients || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading patient stories...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>📖 Patient Stories</h2>
          <p className="text-muted">AI-drafted patient stories awaiting clinical verification</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {patients.map((p) => (
            <div key={p.id} className="card" style={{ borderLeft: p.ai_status === 'VERIFIED' ? '4px solid #00e676' : '4px solid var(--accent-cyan)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-cyan">{p.patient_id}</span>
                    <strong>{p.name}</strong>
                    <span className="text-muted">• {p.age} yrs</span>
                    {p.has_red_flags && <span className="badge badge-danger">🚨 Red Flag</span>}
                    {p.has_contradiction && <span className="badge badge-info">⚠ Contradiction Detected</span>}
                  </div>
                  <p style={{ marginTop: '6px', fontSize: '0.9rem' }}>Complaint: {p.complaint}</p>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                    <span className="badge" style={{
                      background: p.ai_status === 'VERIFIED' ? 'rgba(0,230,118,0.15)' : 'rgba(0,212,255,0.1)',
                      color: p.ai_status === 'VERIFIED' ? '#00e676' : 'var(--accent-cyan)'
                    }}>
                      AI Story: {p.ai_status}
                    </span>
                    <span className="text-muted">Intake: {p.intake_progress}%</span>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(`/doctor/clinical-workspace?patient_id=${p.id}`)}
                >
                  Review Story →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorPatientStories;

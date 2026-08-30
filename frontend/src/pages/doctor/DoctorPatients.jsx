import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';

export const DoctorPatients = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/doctor/dashboard')
      .then(res => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (s) => {
    if (s === 'VERIFIED') return '#00e676';
    if (s === 'IN_REVIEW') return '#00d4ff';
    return '#aaa';
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading patients...</p></div>;

  const patients = data?.patients || [];

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>👥 My Patients</h2>
          <p className="text-muted">Assigned patients — click to open Clinical Workspace</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {patients.map((p) => (
            <div
              key={p.id}
              className="card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', cursor: 'pointer' }}
              onClick={() => navigate(`/doctor/clinical-workspace?patient_id=${p.id}`)}
            >
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="badge badge-cyan">{p.patient_id}</span>
                  <strong style={{ fontSize: '1.05rem' }}>{p.name}</strong>
                  <span className="text-muted">• {p.age} yrs • {p.gender}</span>
                  {p.has_red_flags && <span className="badge badge-danger">🚨 Red Flag</span>}
                  {p.has_contradiction && <span className="badge badge-info">⚠ Contradiction</span>}
                </div>
                <p style={{ marginTop: '6px', color: '#aaa' }}>Chief Complaint: <strong style={{ color: '#fff' }}>{p.complaint}</strong></p>
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="badge" style={{ background: `${statusColor(p.ai_status)}22`, color: statusColor(p.ai_status) }}>
                    AI: {p.ai_status}
                  </span>
                  <span className="text-muted">Intake: {p.intake_progress}%</span>
                </div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/doctor/clinical-workspace?patient_id=${p.id}`); }}>
                Open Clinical Workspace →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorPatients;

import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const DoctorPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/doctor/prescriptions')
      .then(res => setPrescriptions(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading prescriptions...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>💊 Issued Prescriptions</h2>
          <p className="text-muted">All doctor-finalized prescriptions synced to patient dashboards</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {prescriptions.map((rx) => (
            <div key={rx.id} className="card" style={{ borderLeft: '4px solid var(--accent-violet)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-purple">Rx #{rx.prescription_id}</span>
                    <strong>{rx.patient_name}</strong>
                    <span className="badge badge-cyan">{rx.patient_id}</span>
                  </div>
                  <p className="text-muted" style={{ marginTop: '6px', fontSize: '0.85rem' }}>
                    📅 {rx.date} &nbsp;•&nbsp; 🏥 {rx.hospital}
                  </p>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {rx.medicines?.map((m, i) => (
                      <span key={i} className="badge badge-info">{m.name} {m.dosage}</span>
                    ))}
                  </div>
                  {rx.instructions && (
                    <p className="text-muted" style={{ marginTop: '8px', fontSize: '0.82rem' }}>
                      📋 {rx.instructions}
                    </p>
                  )}
                </div>
                <div>
                  <span className="badge badge-success">✓ Synced to Patient</span>
                </div>
              </div>
            </div>
          ))}
          {prescriptions.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="text-muted">No prescriptions issued yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorPrescriptions;

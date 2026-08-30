import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const MyHospitals = () => {
  const { userCode } = useRole();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHosp, setSelectedHosp] = useState(null);

  useEffect(() => {
    client.get('/api/patient/hospitals')
      .then(res => setHospitals(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading hospitals network...</p></div>;

  return (
    <div className="card-container">
      {/* Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-cyan">CareFlow Network</span>
            <span className="badge badge-purple">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>🏥 My Hospitals & Medical Centers</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Primary healthcare facilities, emergency units, and affiliated diagnostic centers.
          </p>
        </div>
      </div>

      {/* Hospital Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '18px', marginTop: '20px' }}>
        {hospitals.map((hosp) => (
          <div
            key={hosp.id}
            className="card"
            style={{
              borderLeft: hosp.is_current ? '4px solid var(--accent-from)' : '4px solid var(--border-card)',
              background: 'var(--bg-card)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0,229,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                  🏥
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{hosp.name}</h3>
                  <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '2px' }}>📍 {hosp.location}</p>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '14px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-info">Dept: {hosp.department}</span>
              {hosp.is_current && <span className="badge badge-success">Active Primary Facility</span>}
            </div>

            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                RECENT CONSULTATION & VISIT HISTORY
              </div>
              {hosp.visit_history.map((vh, i) => (
                <div key={i} style={{ padding: '8px 12px', background: 'var(--bg-input)', borderRadius: '8px', marginBottom: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  📋 {vh}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedHosp(hosp)}>
                View Facility Info
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Hospital Detail Modal */}
      {selectedHosp && (
        <div className="modal-backdrop" onClick={() => setSelectedHosp(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedHosp.name}</h3>
              <button className="close-btn" onClick={() => setSelectedHosp(null)}>✕</button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="detail-row"><span className="lbl">Location / Address:</span><span className="val">{selectedHosp.location}</span></div>
              <div className="detail-row"><span className="lbl">Active Department:</span><span className="val">{selectedHosp.department}</span></div>
              <div className="detail-row"><span className="lbl">Emergency Contact Desk:</span><span className="val">+91 44 2829 3333</span></div>
              <div className="detail-row"><span className="lbl">HIS Integration Status:</span><span className="val" style={{ color: 'var(--success-text)' }}>Active & Connected</span></div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedHosp(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyHospitals;


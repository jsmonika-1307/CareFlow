import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantIntakeMonitor = () => {
  const [monitor, setMonitor] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMonitor();
  }, []);

  const fetchMonitor = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/assistant/intake-monitor');
      setMonitor(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const progressColor = (p) => {
    if (p >= 80) return '#00e676';
    if (p >= 50) return '#00d4ff';
    return '#ff9800';
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading intake monitor...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>📊 AI Intake Monitor</h2>
          <p className="text-muted">Real-time patient intake progress tracking</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {monitor.map((item, idx) => (
            <div key={idx} className="card" style={{ borderLeft: item.requested_assistance ? '4px solid #ff9800' : '4px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-cyan">{item.token}</span>
                    <strong>{item.patient_name}</strong>
                    <span className="text-muted">• {item.age} yrs • {item.patient_id}</span>
                    {item.requested_assistance && <span className="badge badge-danger">⚠ Needs Assistance</span>}
                    {item.red_flags?.length > 0 && <span className="badge badge-danger">🚨 Red Flag</span>}
                  </div>
                  <p style={{ marginTop: '8px', fontSize: '0.85rem', color: '#aaa' }}>
                    Current Step: <strong style={{ color: '#fff' }}>{item.current_step}</strong>
                  </p>
                  {item.missing_docs?.length > 0 && (
                    <div style={{ marginTop: '8px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#aaa' }}>Missing Documents: </span>
                      {item.missing_docs.map((d, i) => (
                        <span key={i} className="badge badge-info" style={{ marginLeft: '6px', fontSize: '0.75rem' }}>{d}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'center', minWidth: '100px' }}>
                  <div style={{
                    width: '72px', height: '72px', borderRadius: '50%',
                    background: `conic-gradient(${progressColor(item.intake_progress)} ${item.intake_progress * 3.6}deg, rgba(255,255,255,0.08) 0deg)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 8px'
                  }}>
                    <div style={{
                      width: '54px', height: '54px', borderRadius: '50%',
                      background: 'var(--card-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.9rem', fontWeight: 700, color: progressColor(item.intake_progress)
                    }}>
                      {item.intake_progress}%
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#aaa' }}>Intake Progress</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssistantIntakeMonitor;

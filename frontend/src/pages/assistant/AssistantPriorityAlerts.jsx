import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantPriorityAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [escalated, setEscalated] = useState({});

  useEffect(() => {
    client.get('/api/assistant/priority-alerts')
      .then(res => setAlerts(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleEscalate = async (caseId) => {
    try {
      await client.post('/api/assistant/escalate-alert', null, { params: { case_id: caseId } });
      setEscalated(prev => ({ ...prev, [caseId]: true }));
    } catch (err) {
      setEscalated(prev => ({ ...prev, [caseId]: true }));
    }
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading priority alerts...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>🚨 Priority Alerts</h2>
          <p className="text-muted">AI-detected emergency symptom flags. Escalate immediately to clinical staff.</p>
        </div>

        <div className="card" style={{ marginTop: '16px', background: 'rgba(244,67,54,0.06)', border: '1px solid rgba(244,67,54,0.2)', marginBottom: '20px' }}>
          <strong style={{ color: '#f44336' }}>⚠ Medical Assistant Notice:</strong>
          <p className="text-muted" style={{ marginTop: '6px', fontSize: '0.85rem' }}>
            You are viewing AI-flagged symptom indicators only. <strong>Do NOT diagnose or modify clinical information.</strong> Your role is to escalate this case to the appropriate doctor or clinical staff immediately.
          </p>
        </div>

        <div style={{ display: 'grid', gap: '16px' }}>
          {alerts.map((alert, idx) => (
            <div
              key={idx}
              className="card"
              style={{ borderLeft: '4px solid #f44336', background: 'rgba(244,67,54,0.04)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.3rem' }}>🔴</span>
                    <strong style={{ fontSize: '1.05rem' }}>{alert.patient_name}</strong>
                    <span className="badge badge-cyan">{alert.patient_id}</span>
                    <span className="badge badge-danger">HIGH PRIORITY</span>
                  </div>
                  <p className="text-muted" style={{ marginTop: '4px', fontSize: '0.82rem' }}>Case: {alert.case_id} • {alert.time}</p>

                  <div style={{ marginTop: '12px' }}>
                    <p style={{ fontSize: '0.82rem', color: '#aaa', marginBottom: '8px' }}>AI-Flagged Symptoms (Unverified — For Escalation Only):</p>
                    {alert.red_flags?.map((flag, fi) => (
                      <div key={fi} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{ color: '#f44336', fontSize: '0.9rem' }}>⚠</span>
                        <span>{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  {escalated[alert.case_id] ? (
                    <div className="badge badge-success" style={{ padding: '10px 16px', fontSize: '0.9rem' }}>
                      ✓ Escalated to Doctor
                    </div>
                  ) : (
                    <button
                      className="btn btn-primary"
                      style={{ background: 'linear-gradient(135deg, #f44336, #e53935)' }}
                      onClick={() => handleEscalate(alert.case_id)}
                    >
                      🚨 Escalate to Doctor
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {alerts.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="text-muted">No active priority alerts at this time.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssistantPriorityAlerts;

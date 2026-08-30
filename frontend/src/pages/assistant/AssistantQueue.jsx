import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantQueue = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/assistant/dashboard');
      setQueue(res.data?.queue || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQueueAction = async (queueId, action) => {
    try {
      await client.post(`/api/assistant/queue/${queueId}/action?action=${action}`);
      fetchQueue();
    } catch (err) {
      console.error(err);
    }
  };

  const statusColor = (s) => {
    if (s === 'ready_for_doctor') return '#00e676';
    if (s === 'active') return '#00d4ff';
    if (s === 'assisted') return '#ff9800';
    if (s === 'waiting') return '#aaa';
    if (s === 'completed') return '#7c4dff';
    return '#aaa';
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading patient queue...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>📋 Patient Queue Management (FCFS)</h2>
          <p className="text-muted">Maintain OPD token flow, call patients, and route to assigned doctors</p>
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
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => alert(`Calling patient token ${item.token_number} to triage desk.`)}
                  >
                    📢 Call
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQueueAction(item.id, 'assist')}
                  >
                    ✅ Mark Arrived
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleQueueAction(item.id, 'route')}
                  >
                    👨‍⚕️ Send to Doctor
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

export default AssistantQueue;

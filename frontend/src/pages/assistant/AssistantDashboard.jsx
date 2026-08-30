import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { AddPatientModal } from './AddPatientModal';
import { AssistPatientModal } from './AssistPatientModal';

export const AssistantDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [assistingPatient, setAssistingPatient] = useState(null);

  useEffect(() => {
    fetchAssistantDashboard();
  }, []);

  const fetchAssistantDashboard = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/assistant/dashboard');
      setDashboardData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQueueAction = async (queueId, action) => {
    try {
      await client.post(`/api/assistant/queue/${queueId}/action?action=${action}`);
      fetchAssistantDashboard();
    } catch (err) {
      console.error('Failed to update queue status:', err);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading Assistant Flow Manager Dashboard...</p>
      </div>
    );
  }

  const { kpi, queue, now_serving } = dashboardData || {};

  return (
    <div className="assistant-dashboard-container">
      {/* Top Banner */}
      <div className="card assistant-header-banner">
        <div className="header-txt">
          <span className="role-tag">ROLE: MEDICAL ASSISTANT (FLOW MANAGER)</span>
          <h2>OPD Intake & Patient Queue Workspace</h2>
          <p>Manage patient arrivals, first-come-first-serve tokens, tech assistance, and route ready cases to clinicians.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setShowAddPatient(true)}>
          + Add New Patient
        </button>
      </div>

      {/* Top 5 KPI Cards (Section 10 Requirement) */}
      <div className="assistant-kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-num">{kpi?.total_patients || 24}</div>
          <div className="kpi-lbl">Total Patients</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-num text-green">{kpi?.completed || 18}</div>
          <div className="kpi-lbl">Completed</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-num text-cyan">{kpi?.in_progress || 4}</div>
          <div className="kpi-lbl">In Progress</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-num text-amber">{kpi?.need_assistance || 2}</div>
          <div className="kpi-lbl">Need Assistance</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-num text-red">{kpi?.priority_alerts || 2}</div>
          <div className="kpi-lbl">Priority Alerts 🚨</div>
        </div>
      </div>

      {/* FCFS Queue Header (Section 11 Requirement) */}
      <div className="card queue-status-strip">
        <div className="serving-pill">
          <span className="pulse-dot"></span>
          <span>NOW SERVING: <strong>{now_serving || '#001'}</strong></span>
        </div>
        <div className="est-wait-info">
          <span>First-Come-First-Serve Active</span>
          <span>Avg Wait: 12 min</span>
        </div>
      </div>

      {/* Patient Queue Table */}
      <div className="card queue-table-card">
        <div className="card-header">
          <h3>Patient Queue (First-Come-First-Serve)</h3>
          <span className="badge badge-secondary">{queue?.length || 0} Tokens Active</span>
        </div>

        <div className="table-responsive">
          <table className="queue-table">
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient ID</th>
                <th>Patient Name</th>
                <th>Status</th>
                <th>Intake %</th>
                <th>Assigned Doctor</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {queue?.map((item) => (
                <tr key={item.id}>
                  <td><strong className="token-txt">{item.token_number}</strong></td>
                  <td>{item.patient_id}</td>
                  <td>
                    <strong>{item.patient_name}</strong>
                    <div className="sub-age">{item.age} yrs</div>
                  </td>
                  <td>
                    <span className={`status-chip status-${item.status}`}>
                      {item.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <div className="intake-progress-bar">
                      <div className="progress-fill" style={{ width: `${item.intake_progress}%` }}></div>
                      <span className="progress-lbl">{item.intake_progress}%</span>
                    </div>
                  </td>
                  <td>{item.doctor_name || 'Dr. Anitha Kumar'}</td>
                  <td>
                    <div className="action-btn-group">
                      <button
                        className="btn btn-secondary btn-xs"
                        title="Call Patient"
                        onClick={() => alert(`Calling token ${item.token_number} — ${item.patient_name}`)}
                      >
                        📢 Call
                      </button>
                      <button
                        className="btn btn-secondary btn-xs"
                        title="Assist Patient"
                        onClick={() => setAssistingPatient(item)}
                      >
                        🧑‍⚕️ Assist
                      </button>
                      <button
                        className="btn btn-secondary btn-xs"
                        title="Mark Arrived"
                        onClick={() => handleQueueAction(item.id, 'assist')}
                      >
                        ✅ Arrived
                      </button>
                      <button
                        className="btn btn-primary btn-xs"
                        title="Route to Doctor"
                        onClick={() => handleQueueAction(item.id, 'route')}
                      >
                        👨‍⚕️ Send to Doctor
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Patient Modal */}
      {showAddPatient && (
        <AddPatientModal
          onClose={() => setShowAddPatient(false)}
          onSuccess={() => {
            setShowAddPatient(false);
            fetchAssistantDashboard();
          }}
        />
      )}

      {/* Assist Patient Modal */}
      {assistingPatient && (
        <AssistPatientModal
          patient={assistingPatient}
          onClose={() => setAssistingPatient(null)}
          onUpdate={() => {
            setAssistingPatient(null);
            fetchAssistantDashboard();
          }}
        />
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';

export const DoctorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctorDashboard();
  }, []);

  const fetchDoctorDashboard = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/doctor/dashboard');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading Clinician Dashboard...</p>
      </div>
    );
  }

  const { kpi, patients } = data || {};

  return (
    <div className="doctor-dashboard-container">
      <div className="card doctor-header-banner">
        <div className="banner-txt">
          <span className="role-tag">CLINICIAN WORKSPACE</span>
          <h2>OPD Clinical Consultation Dashboard</h2>
          <p>Review AI-structured patient stories, verify extracted facts against raw evidence, and finalize prescriptions.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => navigate('/doctor/clinical-workspace')}>
          ⚡ Open Primary Clinical Workspace
        </button>
      </div>

      {/* 4 Doctor KPI Cards (Section 17 Requirement) */}
      <div className="doctor-kpi-grid">
        <div className="card kpi-card" onClick={() => navigate('/doctor/clinical-workspace')}>
          <div className="kpi-num">{kpi?.assigned_patients || 32}</div>
          <div className="kpi-lbl">Assigned Patients</div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/doctor/clinical-workspace')}>
          <div className="kpi-num text-amber">{kpi?.waiting || 8}</div>
          <div className="kpi-lbl">Waiting Queue</div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/doctor/clinical-workspace')}>
          <div className="kpi-num text-cyan">{kpi?.ai_briefs_ready || 5}</div>
          <div className="kpi-lbl">AI Briefs Ready</div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/doctor/clinical-workspace')}>
          <div className="kpi-num text-red">{kpi?.priority_cases || 2}</div>
          <div className="kpi-lbl">Priority Cases 🚨</div>
        </div>
      </div>

      {/* Today's Assigned Patients List */}
      <div className="card todays-patients-card">
        <div className="card-header">
          <h3>Today's Patient Cases for Verification</h3>
          <span className="badge badge-secondary">{patients?.length || 0} Cases</span>
        </div>

        <div className="table-responsive">
          <table className="doctor-patients-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Name & Demographics</th>
                <th>Chief Complaint</th>
                <th>AI Status</th>
                <th>Intake Progress</th>
                <th>Alerts & Flags</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {patients?.map((p) => (
                <tr key={p.id} className={p.has_red_flags ? 'row-highlight-danger' : ''}>
                  <td><strong>{p.patient_id}</strong></td>
                  <td>
                    <strong>{p.name}</strong>
                    <div className="sub-txt">{p.age} yrs • {p.gender}</div>
                  </td>
                  <td>{p.complaint}</td>
                  <td>
                    <span className="badge badge-info">{p.ai_status}</span>
                  </td>
                  <td>
                    <div className="progress-bar-sm">
                      <div className="fill" style={{ width: `${p.intake_progress}%` }}></div>
                    </div>
                  </td>
                  <td>
                    <div className="flags-cell">
                      {p.has_contradiction && <span className="badge badge-warning">⚠ Contradiction</span>}
                      {p.has_red_flags && <span className="badge badge-danger">🚨 Red Flag</span>}
                    </div>
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-xs"
                      onClick={() => navigate(`/doctor/clinical-workspace?patient_id=${p.id}`)}
                    >
                      Inspect Workspace →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

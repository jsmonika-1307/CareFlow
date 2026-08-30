import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { CaseVolumeChart } from '../components/charts/CaseVolumeChart';
import { CaseStatusBadge } from '../components/ui/Badge';
import { useRole } from '../context/RoleContext';

export const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { actorName, role } = useRole();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading Clinical Dashboard...</p>
      </div>
    );
  }

  const { kpi, chart_data, recent_cases, recent_audit, patients } = data || {};

  return (
    <div className="dashboard-grid">
      {/* 4 Top KPI Cards */}
      <div className="kpi-row">
        <div className="card kpi-card" onClick={() => navigate('/audit-trail')}>
          <div className="icon-chip icon-chip-cyan">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 00-3-3.87" />
              <path d="M16 3.13a4 4 0 010 7.75" />
            </svg>
          </div>
          <div className="kpi-info">
            <div className="kpi-number">{kpi?.total_cases || 0}</div>
            <div className="kpi-label">Total Patient Cases</div>
          </div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/evidence-review')}>
          <div className="icon-chip icon-chip-amber">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div className="kpi-info">
            <div className="kpi-number text-amber">{kpi?.pending_review || 0}</div>
            <div className="kpi-label">Pending Doctor Review</div>
          </div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/evidence-review')}>
          <div className="icon-chip icon-chip-green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <div className="kpi-info">
            <div className="kpi-number text-green">{kpi?.verified_stories || 0}</div>
            <div className="kpi-label">Verified Stories Finalized</div>
          </div>
        </div>

        <div className="card kpi-card" onClick={() => navigate('/evidence-review')}>
          <div className="icon-chip icon-chip-red">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div className="kpi-info">
            <div className="kpi-number text-red">{kpi?.low_confidence_flags || 0}</div>
            <div className="kpi-label">Low Confidence Flags</div>
          </div>
        </div>
      </div>

      {/* Main Section: Chart + Doctor Profile */}
      <div className="dash-row-2">
        {/* Case Volume Chart Card */}
        <div className="card chart-card">
          <div className="card-header">
            <div>
              <h3>Weekly Case Intake Volume</h3>
              <p className="card-subtitle">Real-time daily patient intake & extraction metrics</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/new-case')}>
              + New Intake
            </button>
          </div>
          <CaseVolumeChart data={chart_data} />
        </div>

        {/* Doctor Profile Card */}
        <div className="card profile-card">
          <div className="doctor-profile-header">
            <div className="doctor-avatar-lg">PS</div>
            <div>
              <h3 className="doctor-name">{actorName}</h3>
              <p className="doctor-spec">MD, Internal Medicine • OPD Clinic A</p>
            </div>
          </div>

          <div className="status-pill-row">
            <div className="available-pill">
              <span className="pulse-dot"></span>
              <span>Available for Consultations</span>
            </div>
          </div>

          <div className="stat-grid-2x2">
            <div className="stat-box">
              <span className="stat-val">DOC-9420</span>
              <span className="stat-lbl">Physician ID</span>
            </div>
            <div className="stat-box">
              <span className="stat-val">OPD-General</span>
              <span className="stat-lbl">Department</span>
            </div>
            <div className="stat-box">
              <span className="stat-val">12 Yrs</span>
              <span className="stat-lbl">Experience</span>
            </div>
            <div className="stat-box">
              <span className="stat-val">8 Cases</span>
              <span className="stat-lbl">Consulted Today</span>
            </div>
          </div>

          <div className="doctor-quick-btns">
            <button className="btn btn-secondary btn-chip" title="Send Email">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </button>
            <button className="btn btn-secondary btn-chip" title="Notifications">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
              </svg>
            </button>
            <button className="btn btn-secondary btn-chip" onClick={() => navigate('/settings')} title="Settings">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Row 3: Verified Stories Feed & Patients / Notifications */}
      <div className="dash-row-3">
        {/* Verified Patient Stories */}
        <div className="card stories-card">
          <div className="card-header">
            <h3>Recent Verified Patient Stories</h3>
            <span className="badge badge-success">Approved Clinical Records</span>
          </div>

          <div className="stories-list">
            {recent_cases?.filter(c => c.status === 'verified').length === 0 ? (
              <p className="empty-msg">No finalized patient stories yet. Complete a review to generate one.</p>
            ) : (
              recent_cases?.filter(c => c.status === 'verified').map(c => (
                <div key={c.id} className="story-item-card">
                  <div className="story-item-header">
                    <div className="story-patient-name">{c.patient_name}</div>
                    <CaseStatusBadge status={c.status} />
                  </div>
                  <p className="story-text">"{c.story}"</p>
                  <div className="story-meta">
                    <span>Generated on {new Date(c.created_at).toLocaleDateString()}</span>
                    <button className="btn btn-secondary btn-xs" onClick={() => navigate('/evidence-review')}>
                      View Case Evidence
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Side Panel: Active Patients & Real Audit Feed */}
        <div className="dash-side-column">
          {/* Active Patients */}
          <div className="card patients-mini-card">
            <div className="card-header">
              <h3>Active Patients</h3>
              <button className="btn btn-secondary btn-xs" onClick={() => navigate('/new-case')}>+ Add</button>
            </div>
            <div className="patient-mini-list">
              {patients?.slice(0, 4).map(p => (
                <div key={p.id} className="patient-mini-item">
                  <div className="patient-avatar-circle">
                    {p.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="patient-mini-info">
                    <div className="patient-mini-name">{p.name}</div>
                    <div className="patient-mini-meta">{p.age} yrs • {p.gender}</div>
                  </div>
                  <div className="patient-mini-tags">
                    {p.tags?.slice(0, 2).map((t, idx) => (
                      <span key={idx} className="tag-chip">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Notification Feed */}
          <div className="card audit-feed-card">
            <div className="card-header">
              <h3>Live Audit Stream</h3>
              <button className="btn btn-secondary btn-xs" onClick={() => navigate('/audit-trail')}>View All</button>
            </div>
            <div className="audit-feed-list">
              {recent_audit?.slice(0, 5).map(e => (
                <div key={e.id} className="audit-feed-item">
                  <div className="audit-feed-icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div className="audit-feed-content">
                    <div className="audit-feed-action">{e.action.replace('_', ' ').toUpperCase()}</div>
                    <div className="audit-feed-actor">{e.actor}</div>
                  </div>
                  <div className="audit-feed-time">
                    {new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

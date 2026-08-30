import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const PatientHealthStory = () => {
  const { userCode, actorName } = useRole();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const isDemoPatient = userCode === 'CF-P1001';

  useEffect(() => {
    fetchHealthStory();
  }, [userCode]);

  const fetchHealthStory = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/health-story?patient_code=${userCode}`);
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
        <p>Loading your verified health story timeline...</p>
      </div>
    );
  }

  const nodes = data?.story_nodes || [];

  return (
    <div className="health-story-container">
      {/* Header Banner */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-success">✓ Verified Patient Story</span>
            <span className="badge badge-purple">CareFlow Traceability Protocol</span>
            {isDemoPatient && <span className="demo-mode-badge">DEMO DATA</span>}
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>My Verified Patient Story</h2>
          <p className="subtitle" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            End-to-end evidence timeline from original Patient Voice → AI Fact Extraction → Document OCR → Conflict Resolution → Final Doctor Record.
          </p>
        </div>

        <div style={{ padding: '8px 14px', borderRadius: '10px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.2)', textAlign: 'right' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-from)', letterSpacing: '0.05em' }}>CLINICAL GOVERNANCE</div>
          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>AI ASSISTS, DOCTOR DECIDES</div>
        </div>
      </div>

      {/* Story Flow Pipeline Banner */}
      <div className="card story-flow-card" style={{ padding: '20px' }}>
        <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.08em', marginBottom: '12px' }}>
          EVIDENCE PIPELINE STAGES
        </div>
        <div className="flow-diagram-banner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div className="node-chip" style={{ padding: '8px 14px', background: 'rgba(56,189,248,0.12)', border: '1px solid #38bdf8', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
            1. PATIENT VOICE
          </div>
          <span className="arrow" style={{ color: 'var(--accent-from)', fontWeight: '800' }}>→</span>
          <div className="node-chip" style={{ padding: '8px 14px', background: 'rgba(6,182,212,0.12)', border: '1px solid #06b6d4', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
            2. AI EXTRACTED
          </div>
          <span className="arrow" style={{ color: 'var(--accent-from)', fontWeight: '800' }}>→</span>
          <div className="node-chip" style={{ padding: '8px 14px', background: 'rgba(245,166,35,0.12)', border: '1px solid #f5a623', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
            3. DOCUMENT OCR
          </div>
          <span className="arrow" style={{ color: 'var(--accent-from)', fontWeight: '800' }}>→</span>
          <div className="node-chip" style={{ padding: '8px 14px', background: 'rgba(240,84,106,0.12)', border: '1px solid #f0546a', color: 'var(--text-primary)', borderRadius: '8px', fontSize: '12px', fontWeight: '700' }}>
            4. CONFLICT DETECTED
          </div>
          <span className="arrow" style={{ color: 'var(--accent-from)', fontWeight: '800' }}>→</span>
          <div className="node-chip verified-chip" style={{ padding: '8px 14px', background: 'rgba(34,197,94,0.18)', border: '1px solid #22c55e', color: 'var(--success-text)', borderRadius: '8px', fontSize: '12px', fontWeight: '800' }}>
            5. DOCTOR VERIFIED
          </div>
        </div>
      </div>

      {/* Contradiction Alert Banner — Shown ONLY if Demo Patient OR real conflict exists */}
      {isDemoPatient ? (
        <div className="card contradiction-alert-card" style={{ background: 'rgba(240,84,106,0.08)', border: '1px solid rgba(240,84,106,0.3)', padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger-text)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <h3 style={{ fontSize: '1.05rem', margin: 0 }}>Clinical Conflict Resolution Record</h3>
            <span className="badge badge-danger">RESOLVED BY PHYSICIAN</span>
          </div>
          <p style={{ marginTop: '8px', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            <strong>Conflict Detected:</strong> Patient reported <em>"No drug allergies"</em> during intake, but historical EHR records from 2024 flag a confirmed <strong>Penicillin allergy</strong>.
          </p>
          <div style={{ marginTop: '8px', padding: '10px', background: 'var(--bg-input)', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <strong>Doctor Resolution:</strong> Dr. Anitha Kumar verified Penicillin allergy status. System automatically blocked Penicillin-derivative prescriptions for patient safety.
          </div>
        </div>
      ) : null}

      {/* Structured Patient Story Summary Sections */}
      <div className="card story-summary-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <div className="card" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h4 style={{ fontSize: '0.95rem', color: 'var(--accent-from)' }}>Chief Complaint & HPI</h4>
            <span className="badge badge-cyan">AI Extracted</span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {isDemoPatient
              ? 'Exertional breathlessness (onset 5 days ago) accompanied by low-grade fever and mild chest tightness on climbing stairs.'
              : 'No complaints recorded yet. Complete your AI Health Intake to state your symptoms.'}
          </p>
          {!isDemoPatient && (
            <button className="btn btn-primary btn-xs" style={{ marginTop: '10px' }} onClick={() => navigate('/patient/intake')}>
              🎙 Start AI Health Intake
            </button>
          )}
        </div>

        <div className="card" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h4 style={{ fontSize: '0.95rem', color: 'var(--warning-text)' }}>Diagnostic OCR Extracted</h4>
            <span className="badge badge-warning">Document Extracted</span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {isDemoPatient
              ? 'CBC Report: Hb 10.2 g/dL (Mild Anemia), Fasting Blood Glucose 148 mg/dL (Elevated). Doctor review complete.'
              : 'No diagnostic lab reports uploaded yet. Upload your lab tests or scans to extract medical facts.'}
          </p>
          {!isDemoPatient && (
            <button className="btn btn-secondary btn-xs" style={{ marginTop: '10px' }} onClick={() => navigate('/patient/reports')}>
              📄 Upload Reports
            </button>
          )}
        </div>

        <div className="card" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-card)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h4 style={{ fontSize: '0.95rem', color: 'var(--success-text)' }}>Final Doctor Verification</h4>
            <span className="badge badge-success">Doctor Verified</span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {isDemoPatient
              ? 'Dr. Anitha Kumar finalized verified patient story. Issued Rx #RX-101 and scheduled follow-up in 14 days.'
              : 'Awaiting physician OPD review. Your doctor will verify your AI intake facts during your consultation.'}
          </p>
        </div>
      </div>

      {/* Chronological Timeline Nodes List */}
      <div className="card story-timeline-card" style={{ padding: '24px' }}>
        <h3 style={{ marginBottom: '18px', fontSize: '1.1rem' }}>
          Chronological Evidence Timeline {isDemoPatient ? '(2024 — 2026)' : `(Account: ${actorName || userCode})`}
        </h3>

        <div className="story-nodes-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {nodes.map((node, i) => (
            <div key={i} className="story-node-item" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div className="node-sidebar-marker" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span className="marker-dot" style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--accent-from)', boxShadow: '0 0 8px var(--accent-from)' }} />
                {i < nodes.length - 1 && <span className="marker-line" style={{ width: '2px', height: '50px', background: 'var(--border-card)', marginTop: '4px' }} />}
              </div>

              <div className="node-body" style={{ flex: 1, padding: '14px 18px', background: 'var(--bg-input)', border: '1px solid var(--border-card)', borderRadius: '12px' }}>
                <div className="node-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className="provenance-tag provenance-patient">{node.tag || 'PATIENT'}</span>
                    <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>{node.type}</strong>
                  </div>
                  <span className="node-time" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{node.time}</span>
                </div>
                <div className="node-text" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {node.text}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PatientHealthStory;

import React, { useState } from 'react';
import { useRole } from '../context/RoleContext';

export const Settings = () => {
  const { role, actorName, userCode, switchRole } = useRole();
  const [lang, setLang] = useState('English');
  const [notifs, setNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(true);
  const [consent, setConsent] = useState(true);
  const [researchConsent, setResearchConsent] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="card-container">
      {/* Page Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-cyan">System Settings</span>
            <span className="badge badge-purple">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>⚙️ Profile, Privacy & System Settings</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Manage account details, language preferences, notification channels, consent governance, and security.
          </p>
        </div>
      </div>

      {/* AI ASSISTS, DOCTOR DECIDES Safety Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, rgba(0,229,255,0.08) 0%, rgba(139,92,246,0.08) 100%)',
        border: '1px solid rgba(0,229,255,0.2)',
        padding: '16px 24px',
        borderRadius: '14px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--accent-from)', letterSpacing: '0.05em' }}>
          🛡️ AI ASSISTS — DOCTOR DECIDES
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px', maxWidth: '600px', margin: '6px auto 0' }}>
          CareFlow AI assists clinical workflow by extracting, structuring, and suggesting — but all clinical decisions, prescriptions, and medical records require physician verification and approval.
        </p>
      </div>

      {/* Profile Information Section */}
      <div className="card" style={{ background: 'var(--bg-card)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
          👤 Profile Information
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" type="text" value={actorName} readOnly style={{ opacity: 0.7 }} />
          </div>
          <div className="form-group">
            <label className="form-label">Patient ID / User Code</label>
            <input className="form-control" type="text" value={userCode} readOnly style={{ opacity: 0.7 }} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" type="email" defaultValue="arun.kumar@email.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input className="form-control" type="tel" defaultValue="+91 98765 43210" />
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="card" style={{ background: 'var(--bg-card)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '16px', color: 'var(--text-primary)' }}>
          🌐 Language & Notification Preferences
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Preferred Language</label>
            <select className="form-control" value={lang} onChange={e => setLang(e.target.value)}>
              <option value="English">English</option>
              <option value="Tamil">Tamil / தமிழ்</option>
              <option value="Hindi">Hindi / हिन्दी</option>
              <option value="Telugu">Telugu / తెలుగు</option>
              <option value="Kannada">Kannada / ಕನ್ನಡ</option>
              <option value="Malayalam">Malayalam / മലയാളം</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={notifs}
                onChange={e => setNotifs(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-from)' }}
              />
              Enable Push Notifications
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={smsNotifs}
                onChange={e => setSmsNotifs(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-from)' }}
              />
              Enable SMS Appointment Reminders
            </label>
          </div>
        </div>
      </div>

      {/* Consent Governance & Data Isolation Panel */}
      <div className="card" style={{
        background: 'var(--bg-card)',
        borderLeft: '4px solid var(--warning-text)'
      }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px', color: 'var(--text-primary)' }}>
          🔒 Consent Governance & Data Isolation
        </h3>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
          Control how your clinical data is stored, shared, and used. CareFlow follows ABDM (Ayushman Bharat Digital Mission) and DISHA compliance protocols.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ padding: '14px 18px', background: 'var(--bg-input)', border: '1px solid var(--border-card)', borderRadius: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={consent}
                onChange={e => setConsent(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-from)' }}
              />
              <div>
                <strong>Clinical Data Sharing Consent</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Allow doctor-verified medical records to be shared with treating physicians at affiliated hospitals via ABDM Health Locker.
                </div>
              </div>
            </label>
          </div>

          <div style={{ padding: '14px 18px', background: 'var(--bg-input)', border: '1px solid var(--border-card)', borderRadius: '10px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.92rem' }}>
              <input
                type="checkbox"
                checked={researchConsent}
                onChange={e => setResearchConsent(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'var(--accent-from)' }}
              />
              <div>
                <strong>Research Data Sharing (Anonymized)</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                  Consent to share de-identified clinical data for medical research. All PII is removed before sharing.
                </div>
              </div>
            </label>
          </div>

          <div style={{ padding: '12px 16px', background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.2)', borderRadius: '10px' }}>
            <p style={{ fontSize: '0.83rem', color: 'var(--warning-text)', margin: 0 }}>
              ⚠ <strong>Data Isolation Notice:</strong> Only doctor-verified clinical records are visible inside the patient portal. AI-extracted draft data is stored separately and never merged into official records without physician approval.
            </p>
          </div>
        </div>
      </div>

      {/* Security & Role Control (for demo) */}
      <div className="card" style={{ background: 'var(--bg-card)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px', color: 'var(--text-primary)' }}>
          🔐 Security & Role Control
        </h3>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
          Switch active role for demo testing and module validation. In production, role is assigned via hospital LDAP / SSO.
        </p>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${role === 'patient' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => switchRole('patient')}
          >
            🧑 Patient — Arun Kumar
          </button>
          <button
            className={`btn ${role === 'assistant' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => switchRole('assistant')}
          >
            👩‍💼 Medical Assistant — Priya Nair
          </button>
          <button
            className={`btn ${role === 'doctor' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => switchRole('doctor')}
          >
            👨‍⚕️ Doctor — Dr. Anitha Kumar
          </button>
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
        {saved && (
          <span style={{ color: 'var(--success-text)', fontWeight: '600', alignSelf: 'center', fontSize: '0.9rem' }}>
            ✓ Settings saved successfully
          </span>
        )}
        <button className="btn btn-primary" onClick={handleSave}>
          💾 Save All Settings
        </button>
        <button
          className="btn"
          style={{ background: 'rgba(244,67,54,0.12)', color: '#f44336', border: '1px solid rgba(244,67,54,0.3)', fontWeight: '600' }}
          onClick={() => alert('Logging out of CareFlow AI...')}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Settings;


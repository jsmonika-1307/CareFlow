import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRole } from '../context/RoleContext';
import '../styles/global.css';

export const Auth = () => {
  const navigate = useNavigate();
  const { login, register, demoLogin, theme, toggleTheme } = useRole();

  const [selectedRole, setSelectedRole] = useState('patient'); // patient | assistant | doctor
  const [activeTab, setActiveTab] = useState('login'); // login | register
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter your email or User ID and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      redirectUser(user.role);
    } catch (err) {
      setErrorMsg('Authentication failed. Please check credentials or try Demo Login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName || !email || !password) {
      setErrorMsg('Please complete all required registration fields.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const user = await register(fullName, email, password, selectedRole);
      redirectUser(user.role);
    } catch (err) {
      setErrorMsg('Registration failed. Email may already be registered.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (roleType) => {
    setLoading(true);
    try {
      const user = await demoLogin(roleType);
      redirectUser(user.role);
    } catch (err) {
      setErrorMsg('Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const redirectUser = (userRole) => {
    if (userRole === 'patient') navigate('/patient/overview');
    else if (userRole === 'assistant') navigate('/medical-assistant');
    else if (userRole === 'doctor') navigate('/doctor');
    else navigate('/patient/overview');
  };

  return (
    <div className="auth-portal-page">
      {/* Top Header Strip */}
      <div className="auth-header-strip">
        <div className="auth-brand-logo">
          <div className="brand-icon-box">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div>
            <h2 className="brand-heading">CARE FLOW AI</h2>
            <span className="brand-subtext">Clinical Workflow Architecture</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Light / Dark Mode">
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>
      </div>

      <div className="auth-container">
        {/* Hero Section */}
        <div className="auth-welcome-card">
          <div className="badge badge-cyan" style={{ marginBottom: '12px', padding: '6px 14px', fontSize: '0.78rem', fontWeight: 700 }}>
            🏥 INTELLIGENT HEALTHCARE WORKFLOW SYSTEM
          </div>
          <h1>CARE FLOW AI</h1>
          <p className="auth-subtitle">
            Connecting <strong>Patient Voice</strong> → <strong>AI Intake</strong> → <strong>Medical Assistant Triage</strong> → <strong>Doctor Verification</strong> → <strong>Verified Patient Story</strong>
          </p>

          {/* Workflow Pipeline Graphic Pill */}
          <div className="pipeline-graphic-pill" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginTop: '18px', flexWrap: 'wrap' }}>
            <span className="pipeline-node" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>👤 PATIENT</span>
            <span style={{ color: 'var(--accent-from)', fontWeight: 800 }}>→</span>
            <span className="pipeline-node" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>🤖 CARE FLOW AI</span>
            <span style={{ color: 'var(--accent-from)', fontWeight: 800 }}>→</span>
            <span className="pipeline-node" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>🩺 ASSISTANT</span>
            <span style={{ color: 'var(--accent-from)', fontWeight: 800 }}>→</span>
            <span className="pipeline-node" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>👨‍⚕️ DOCTOR</span>
            <span style={{ color: 'var(--accent-from)', fontWeight: 800 }}>→</span>
            <span className="pipeline-node" style={{ background: 'var(--success-bg)', border: '1px solid var(--success-border)', color: 'var(--success-text)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800 }}>✓ VERIFIED STORY</span>
          </div>
        </div>

        {/* Role Selector Grid */}
        <div className="role-selection-section">
          <label className="section-label">Select Account Portal Role:</label>
          <div className="role-cards-grid">
            <div
              className={`role-card ${selectedRole === 'patient' ? 'selected' : ''}`}
              onClick={() => setSelectedRole('patient')}
            >
              <div className="role-icon">👤</div>
              <div className="role-title">PATIENT PORTAL</div>
              <div className="role-desc">State symptoms, upload lab reports, answer AI intake questions & view verified stories.</div>
            </div>

            <div
              className={`role-card ${selectedRole === 'assistant' ? 'selected' : ''}`}
              onClick={() => setSelectedRole('assistant')}
            >
              <div className="role-icon">🩺</div>
              <div className="role-title">MEDICAL ASSISTANT</div>
              <div className="role-desc">Manage FCFS OPD queue, monitor intake progress & escalate priority cases.</div>
            </div>

            <div
              className={`role-card ${selectedRole === 'doctor' ? 'selected' : ''}`}
              onClick={() => setSelectedRole('doctor')}
            >
              <div className="role-icon">👨‍⚕️</div>
              <div className="role-title">CLINICIAN WORKSPACE</div>
              <div className="role-desc">Review AI insights, approve/edit facts, resolve contradictions & finalize prescriptions.</div>
            </div>
          </div>
        </div>

        {/* Auth Box: Login & Register Tabs */}
        <div className="auth-form-card">
          <div className="auth-tabs">
            <button
              className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
            >
              🔑 Account Login
            </button>
            <button
              className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
            >
              ✨ Register New Patient / Account
            </button>
          </div>

          {errorMsg && <div className="auth-alert alert-error">{errorMsg}</div>}

          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="auth-form">
              <div className="form-group">
                <label>Email Address or User ID</label>
                <input
                  type="text"
                  placeholder={
                    selectedRole === 'patient'
                      ? 'e.g. arun.kumar@careflow.ai or your email'
                      : selectedRole === 'assistant'
                      ? 'e.g. priya.assistant@careflow.ai'
                      : 'e.g. dr.anitha@careflow.ai'
                  }
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                {loading ? 'Authenticating...' : `Sign In to ${selectedRole.toUpperCase()} Portal →`}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="auth-form">
              <div className="card" style={{ background: 'var(--info-bg)', border: '1px solid var(--border-card)', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px' }}>
                <p style={{ fontSize: '0.82rem', color: 'var(--info-text)', margin: 0, lineHeight: 1.4 }}>
                  ℹ️ <strong>Fresh Unpopulated Account:</strong> Registering as a new patient creates a brand new, empty health portal where you can upload your own reports, state symptoms, and build your health story from scratch.
                </p>
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter full legal name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Create secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Registering As</label>
                <input type="text" value={`${selectedRole.toUpperCase()} ACCOUNT`} disabled className="input-disabled" style={{ fontWeight: 700, color: 'var(--accent-from)' }} />
              </div>

              <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
                {loading ? 'Registering...' : `Create New ${selectedRole.toUpperCase()} Account →`}
              </button>
            </form>
          )}

          {/* DEMO LOGIN SECTION */}
          <div className="demo-login-divider">
            <span>OR INSTANT DEMO EVALUATION</span>
          </div>

          <div className="demo-login-section">
            <h4 className="demo-title">⚡ Instant Demo Portal Access</h4>
            <p className="demo-sub">Directly test populated clinical cases, intake AI, OPD queue, and doctor verification using seeded demo accounts</p>

            <div className="demo-buttons-grid">
              <button
                type="button"
                className="btn btn-demo btn-demo-patient"
                onClick={() => handleDemoLogin('patient')}
                disabled={loading}
              >
                👤 Demo Patient (Arun)
              </button>

              <button
                type="button"
                className="btn btn-demo btn-demo-assistant"
                onClick={() => handleDemoLogin('assistant')}
                disabled={loading}
              >
                🩺 Demo Assistant (Priya)
              </button>

              <button
                type="button"
                className="btn btn-demo btn-demo-doctor"
                onClick={() => handleDemoLogin('doctor')}
                disabled={loading}
              >
                👨‍⚕️ Demo Doctor (Dr. Anitha)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;

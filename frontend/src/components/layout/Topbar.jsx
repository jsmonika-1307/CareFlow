import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRole } from '../../context/RoleContext';

export const Topbar = ({ title, subtitle, onMenuClick }) => {
  const { role, actorName, actorSub, userCode, isDemoMode, theme, toggleTheme, logout, switchRole } = useRole();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'CF';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <header className="topbar">
      <div className="topbar-left-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {onMenuClick && (
          <button className="mobile-hamburger-btn" onClick={onMenuClick} title="Toggle Navigation Menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        )}
        <div className="topbar-title-area">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1>{title || 'CareFlow AI Workspace'}</h1>
            {isDemoMode && <span className="demo-mode-badge">⚡ DEMO MODE</span>}
          </div>
          <p className="topbar-subtitle">{subtitle || 'Patient Voice → Verified Patient Story'}</p>
        </div>
      </div>

      <div className="topbar-actions">
        {/* Global Light / Dark Theme Toggle Button */}
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
        </button>

        {/* Role Switcher Pill */}
        <div className="role-switcher-chip">
          <span className="role-label">Role:</span>
          <select 
            value={role || 'patient'} 
            onChange={(e) => switchRole(e.target.value)}
            className="role-select"
          >
            <option value="patient">Patient ({actorName || 'Patient'})</option>
            <option value="assistant">Medical Assistant (Priya Nair)</option>
            <option value="doctor">Doctor (Dr. Anitha Kumar)</option>
          </select>
        </div>

        {/* Profile Chip with Dropdown */}
        <div className="profile-dropdown-container" ref={dropdownRef} style={{ position: 'relative' }}>
          <div className="profile-chip" onClick={() => setShowProfileMenu(!showProfileMenu)}>
            <div className="profile-avatar">
              {getInitials(actorName)}
            </div>
            <div className="profile-info">
              <div className="profile-name">{actorName || 'CareFlow User'}</div>
              <div className="profile-role">ID: {userCode}</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: '4px', opacity: 0.7 }}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>

          {showProfileMenu && (
            <div className="profile-dropdown-menu">
              <div className="dropdown-header">
                <strong>{actorName}</strong>
                <span>{actorSub}</span>
                <span className="badge badge-cyan" style={{ marginTop: '4px', fontSize: '0.7rem' }}>ID: {userCode}</span>
                {isDemoMode && <div style={{ marginTop: '4px' }}><span className="demo-mode-badge">DEMO MODE ACTIVE</span></div>}
              </div>
              <div className="dropdown-divider" />
              <button className="dropdown-item" onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}>
                👤 View Profile
              </button>
              <button className="dropdown-item" onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}>
                ⚙️ Account Settings
              </button>
              <button className="dropdown-item" onClick={() => { toggleTheme(); setShowProfileMenu(false); }}>
                {theme === 'light' ? '🌙 Switch to Dark Mode' : '☀️ Switch to Light Mode'}
              </button>
              <div className="dropdown-divider" />
              <button className="dropdown-item text-danger" onClick={handleLogout}>
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useRole } from '../../context/RoleContext';

export const Sidebar = ({ isOpen, onClose }) => {
  const { role, isDemoMode } = useRole();

  const getNavItems = () => {
    if (role === 'patient') {
      return [
        { to: '/patient/overview', label: 'Overview', icon: 'grid' },
        { to: '/patient/intake', label: 'AI Health Intake', icon: 'mic', highlight: true },
        { to: '/patient/health-story', label: 'My Health Story', icon: 'book-open' },
        { to: '/patient/history', label: 'Medical History', icon: 'clock' },
        { to: '/patient/reports', label: 'My Reports', icon: 'file-text' },
        { to: '/patient/prescriptions', label: 'My Prescriptions', icon: 'pill' },
        { to: '/patient/appointments', label: 'My Appointments', icon: 'calendar' },
        { to: '/patient/doctors', label: 'My Doctors', icon: 'user' },
        { to: '/patient/hospitals', label: 'My Hospitals', icon: 'activity' },
        { to: '/patient/notifications', label: 'Notifications', icon: 'bell' },
        { to: '/settings', label: 'Settings', icon: 'settings' },
      ];
    } else if (role === 'assistant') {
      return [
        { to: '/medical-assistant', label: 'Dashboard', icon: 'grid' },
        { to: '/medical-assistant/queue', label: 'Patient Queue', icon: 'list', highlight: true },
        { to: '/medical-assistant/patients', label: 'Patients', icon: 'users' },
        { to: '/medical-assistant/appointments', label: 'Appointments', icon: 'calendar' },
        { to: '/medical-assistant/intake-monitor', label: 'AI Intake Monitor', icon: 'activity' },
        { to: '/medical-assistant/documents', label: 'Documents', icon: 'file-text' },
        { to: '/medical-assistant/priority-alerts', label: 'Priority Alerts', icon: 'alert-triangle' },
        { to: '/settings', label: 'Settings', icon: 'settings' },
      ];
    } else {
      // Doctor
      return [
        { to: '/doctor', label: 'Clinical Workspace', icon: 'grid' },
        { to: '/doctor/queue', label: 'Patient Queue', icon: 'list' },
        { to: '/doctor/patients', label: 'My Patients', icon: 'users' },
        { to: '/doctor/patient-stories', label: 'Patient Stories', icon: 'book-open' },
        { to: '/doctor/ai-insights', label: 'AI Insights', icon: 'cpu' },
        { to: '/doctor/reports', label: 'Reports', icon: 'file-text' },
        { to: '/doctor/prescriptions', label: 'Prescriptions', icon: 'pill' },
        { to: '/doctor/appointments', label: 'Appointments', icon: 'calendar' },
        { to: '/settings', label: 'Settings', icon: 'settings' },
      ];
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-logo-square">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#070b16" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <div className="brand-text">
            <h2>CareFlow AI</h2>
            <span className="brand-subtitle">Intelligent Care Workflow</span>
          </div>
          {onClose && (
            <button className="mobile-sidebar-close" onClick={onClose}>
              ✕
            </button>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-title">
            {role === 'patient' ? 'PATIENT PORTAL' : role === 'assistant' ? 'ASSISTANT WORKSPACE' : 'CLINICIAN WORKSPACE'}
          </div>
          
          {getNavItems().map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              onClick={onClose}
              end={item.to === '/medical-assistant' || item.to === '/doctor' || item.to === '/patient/overview'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${item.highlight ? 'highlight-item' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer / System Info */}
        <div className="sidebar-footer">
          <div className="system-pill">
            <span className="pulse-dot"></span>
            <span>{isDemoMode ? 'Demo Mode Active' : 'HIS Connected'}</span>
          </div>
        </div>
      </aside>
    </>
  );
};

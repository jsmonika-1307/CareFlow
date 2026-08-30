import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

const typeIcon = (type) => {
  if (type === 'prescription') return '💊';
  if (type === 'appointment') return '📅';
  if (type === 'report') return '📄';
  if (type === 'priority') return '🚨';
  return '🔔';
};

const typeBadge = (type) => {
  if (type === 'prescription') return 'badge-purple';
  if (type === 'appointment') return 'badge-cyan';
  if (type === 'report') return 'badge-info';
  if (type === 'priority') return 'badge-danger';
  return 'badge-info';
};

export const PatientNotifications = () => {
  const { userCode } = useRole();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    client.get(`/api/patient/notifications?patient_code=${userCode}`)
      .then(res => setNotifications(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userCode]);

  const markRead = (id, targetPath) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    if (targetPath) {
      navigate(targetPath);
    }
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const filteredList = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading notifications...</p></div>;

  return (
    <div className="card-container">
      {/* Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-cyan">Notifications Center</span>
            {unreadCount > 0 && <span className="badge badge-danger">{unreadCount} Unread Alerts</span>}
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>🔔 Real-time Health Alerts & Notifications</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Prescription updates, OPD appointment reminders, lab OCR status, and medical alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <button className="btn btn-secondary" onClick={markAllRead}>
            ✓ Mark All as Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', margin: '20px 0' }}>
        <button
          onClick={() => setFilter('all')}
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
        >
          All Notifications ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`btn btn-sm ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
        >
          Unread Only ({unreadCount})
        </button>
      </div>

      {/* Notification List */}
      <div style={{ display: 'grid', gap: '14px' }}>
        {filteredList.map((notif) => {
          const targetPath = notif.type === 'prescription' ? '/patient/prescriptions'
            : notif.type === 'appointment' ? '/patient/appointments'
            : notif.type === 'report' ? '/patient/reports'
            : '/patient/health-story';

          return (
            <div
              key={notif.id}
              className="card"
              style={{
                display: 'flex',
                justify: 'space-between',
                alignItems: 'flex-start',
                gap: '16px',
                background: notif.read ? 'var(--bg-card)' : 'rgba(0,229,255,0.06)',
                borderLeft: notif.read ? '4px solid rgba(255,255,255,0.08)' : '4px solid var(--accent-from)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onClick={() => markRead(notif.id, targetPath)}
            >
              <div style={{ fontSize: '2rem', lineHeight: 1, paddingTop: '4px' }}>
                {typeIcon(notif.type)}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{notif.title}</strong>
                  <span className={`badge ${typeBadge(notif.type)}`}>{notif.type.toUpperCase()}</span>
                  {!notif.read && <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>NEW</span>}
                </div>
                <p style={{ marginTop: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{notif.message}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                  <span className="text-muted" style={{ fontSize: '0.8rem' }}>🕐 {notif.time}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-from)', fontWeight: '600' }}>View Details →</span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredList.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p className="text-muted">No notifications in this view.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientNotifications;


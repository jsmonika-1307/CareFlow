import React, { useState, useEffect } from 'react';
import client from '../api/client';

export const AuditTrail = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAuditLog();
  }, []);

  const fetchAuditLog = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/audit?limit=100');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to load audit log:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportJSON = () => {
    window.open('http://localhost:8000/api/audit/export', '_blank');
  };

  const filteredLogs = logs.filter((log) => {
    const q = search.toLowerCase();
    return (
      log.actor.toLowerCase().includes(q) ||
      log.action.toLowerCase().includes(q) ||
      JSON.stringify(log.details).toLowerCase().includes(q)
    );
  });

  return (
    <div className="audit-page">
      <div className="card audit-card">
        <div className="card-header">
          <div>
            <h2>Append-Only Audit Trail & Compliance Log</h2>
            <p className="card-subtitle">
              Every NLP extraction, fact triaging, edit, and finalization is timestamped and attributed for clinical governance.
            </p>
          </div>
          <button className="btn btn-primary" onClick={handleExportJSON}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export Compliance Log (JSON)
          </button>
        </div>

        {/* Search Bar */}
        <div className="audit-filter-bar">
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search audit trail by actor, action, or case ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="record-count">{filteredLogs.length} Log Entries</span>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading Audit Records...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor & Role</th>
                  <th>Action Event</th>
                  <th>Audit Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-row">No audit log entries matched your query.</td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="time-cell">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="actor-cell">
                        <span className="actor-badge">{log.actor}</span>
                      </td>
                      <td className="action-cell">
                        <span className={`action-tag tag-${log.action}`}>
                          {log.action.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="details-cell">
                        <pre className="json-details">{JSON.stringify(log.details, null, 2)}</pre>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantDocuments = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/assistant/documents')
      .then(res => setDocs(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColor = (s) => s === 'Complete' ? '#00e676' : '#ff9800';

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading documents...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>📁 Document Readiness</h2>
          <p className="text-muted">Check and help patients complete required medical document submissions</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {docs.map((d, idx) => (
            <div key={idx} className="card" style={{ borderLeft: d.completeness_status === 'Complete' ? '4px solid #00e676' : '4px solid #ff9800' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className="badge badge-cyan">{d.patient_id}</span>
                    <strong>{d.patient_name}</strong>
                    <span className="text-muted">→ {d.assigned_doctor}</span>
                  </div>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span>📄 Uploaded: <strong>{d.uploaded_reports}</strong> report(s)</span>
                    <span
                      className="badge"
                      style={{ background: `${statusColor(d.completeness_status)}22`, color: statusColor(d.completeness_status) }}
                    >
                      {d.completeness_status}
                    </span>
                  </div>
                  {d.missing_documents?.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                      <span style={{ fontSize: '0.82rem', color: '#ff9800' }}>⚠ Missing: </span>
                      {d.missing_documents.map((doc, i) => (
                        <span key={i} className="badge badge-info" style={{ marginLeft: '6px', fontSize: '0.75rem' }}>{doc}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => alert(`Assisting patient ${d.patient_id} with document upload`)}
                  >
                    Help Upload
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssistantDocuments;

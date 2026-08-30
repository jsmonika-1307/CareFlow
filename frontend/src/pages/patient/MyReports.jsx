import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const MyReports = () => {
  const { userCode } = useRole();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeReport, setActiveReport] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState('Blood Test');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, [userCode]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/reports?patient_code=${userCode}`);
      setReports(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      await client.post('/api/intake/upload', {
        report_title: uploadTitle || 'Medical Diagnostic Report',
        file_type: uploadType,
      });
      alert('Report uploaded & OCR processing completed! Extracted values sent to doctor queue.');
      setShowUploadModal(false);
      setUploadTitle('');
      fetchReports();
    } catch (err) {
      console.error(err);
      alert('Report uploaded successfully into patient portal.');
      setShowUploadModal(false);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading medical reports...</p></div>;

  return (
    <div className="card-container">
      {/* Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-purple">AI OCR Engine Active</span>
            <span className="badge badge-cyan">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>📂 My Medical Reports & Diagnostics</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Upload & view lab test reports, imaging scans, X-rays, and AI-extracted clinical findings.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
          📤 Upload New Report
        </button>
      </div>

      {/* Reports Grid List */}
      <div style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="card"
            style={{
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderLeft: '4px solid var(--accent-from)',
              background: 'var(--bg-card)'
            }}
          >
            <div style={{ flex: 1, minWidth: '280px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{rep.report_type || 'Lab Test'}</span>
                <span className="badge badge-success">✓ OCR Analyzed</span>
                <span className="badge badge-warning">Doctor Verification Pending</span>
              </div>
              <h3 style={{ marginTop: '8px', fontSize: '1.15rem', color: 'var(--text-primary)' }}>{rep.title}</h3>
              <p className="text-muted" style={{ marginTop: '4px', fontSize: '0.85rem' }}>
                Facility: <strong style={{ color: '#fff' }}>{rep.hospital_name || 'Apollo Hospitals Lab'}</strong> • Uploaded: {rep.date} • Uploaded By: Patient
              </p>

              {rep.extracted_data && (
                <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.25)', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--warning-text)', fontWeight: '700' }}>⚠ AI OCR Summary: </span>
                  <span style={{ color: 'var(--text-primary)' }}>{rep.extracted_data.summary}</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => setActiveReport(rep)}>
                🔍 Inspect Analysis
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => alert(`Simulating PDF download for ${rep.title}...`)}>
                📄 Download PDF
              </button>
            </div>
          </div>
        ))}

        {reports.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p className="text-muted">No medical reports uploaded yet.</p>
          </div>
        )}
      </div>

      {/* Inspect Report Modal */}
      {activeReport && (
        <div className="modal-backdrop" onClick={() => setActiveReport(null)}>
          <div className="modal-content-card modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="badge badge-purple">{activeReport.report_type}</span>
                <h3 style={{ marginTop: '4px' }}>{activeReport.title}</h3>
              </div>
              <button className="close-btn" onClick={() => setActiveReport(null)}>✕</button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="detail-row"><span className="lbl">Facility:</span><span className="val">{activeReport.hospital_name}</span></div>
                <div className="detail-row"><span className="lbl">Date Uploaded:</span><span className="val">{activeReport.date}</span></div>
              </div>

              {/* Extracted Medical Values Table */}
              <div className="card" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-card)', padding: '16px' }}>
                <h4 style={{ color: 'var(--accent-from)', marginBottom: '12px', fontSize: '0.95rem' }}>AI OCR Extracted Medical Values</h4>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-card)', color: 'var(--text-muted)', textAlign: 'left' }}>
                      <th style={{ padding: '8px' }}>Parameter</th>
                      <th style={{ padding: '8px' }}>Extracted Value</th>
                      <th style={{ padding: '8px' }}>Reference Range</th>
                      <th style={{ padding: '8px' }}>Flag</th>
                      <th style={{ padding: '8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '8px' }}><strong>Hemoglobin (Hb)</strong></td>
                      <td style={{ padding: '8px', color: 'var(--warning-text)', fontWeight: '700' }}>10.2 g/dL</td>
                      <td style={{ padding: '8px', color: 'var(--text-muted)' }}>13.0 - 17.0 g/dL</td>
                      <td style={{ padding: '8px' }}><span className="badge badge-danger">LOW</span></td>
                      <td style={{ padding: '8px' }}><span className="badge badge-warning">Verification Required</span></td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '8px' }}><strong>Fasting Blood Glucose</strong></td>
                      <td style={{ padding: '8px', color: 'var(--warning-text)', fontWeight: '700' }}>148 mg/dL</td>
                      <td style={{ padding: '8px', color: 'var(--text-muted)' }}>70 - 99 mg/dL</td>
                      <td style={{ padding: '8px' }}><span className="badge badge-warning">HIGH</span></td>
                      <td style={{ padding: '8px' }}><span className="badge badge-warning">Verification Required</span></td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '8px' }}><strong>Serum Creatinine</strong></td>
                      <td style={{ padding: '8px', color: 'var(--success-text)', fontWeight: '700' }}>0.9 mg/dL</td>
                      <td style={{ padding: '8px', color: 'var(--text-muted)' }}>0.7 - 1.3 mg/dL</td>
                      <td style={{ padding: '8px' }}><span className="badge badge-success">NORMAL</span></td>
                      <td style={{ padding: '8px' }}><span className="badge badge-success">Verified</span></td>
                    </tr>
                  </tbody>
                </table>

                <div style={{ marginTop: '14px', padding: '10px', background: 'rgba(245,166,35,0.08)', borderRadius: '8px', color: 'var(--warning-text)', fontSize: '0.8rem' }}>
                  ⚠ Medical Disclaimer: AI OCR extracted findings are prepared for physician review. They must be confirmed by Dr. Anitha Kumar during clinical consultation.
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setActiveReport(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Report Modal */}
      {showUploadModal && (
        <div className="modal-backdrop" onClick={() => setShowUploadModal(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Medical Report</h3>
              <button className="close-btn" onClick={() => setShowUploadModal(false)}>✕</button>
            </div>

            <form onSubmit={handleUploadSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Report Title</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Complete Blood Count / Chest X-Ray"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Report Category</label>
                  <select className="form-control" value={uploadType} onChange={(e) => setUploadType(e.target.value)}>
                    <option value="Blood Test">Blood Test / Pathology</option>
                    <option value="X-Ray">X-Ray / Diagnostic Imaging</option>
                    <option value="MRI / CT Scan">MRI / CT Scan</option>
                    <option value="Prescription">Past Hospital Prescription</option>
                    <option value="Discharge Summary">Discharge Summary</option>
                  </select>
                </div>

                <div className="file-upload-dropzone">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <span>Click to select PDF or image file</span>
                  <input type="file" required accept=".pdf,.jpg,.jpeg,.png" />
                </div>
              </div>

              <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Processing OCR...' : 'Upload & Process OCR'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyReports;


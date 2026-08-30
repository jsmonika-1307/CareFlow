import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';

export const DoctorReports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client.get('/api/patient/reports?patient_code=CF-P1001')
      .then(res => setReports(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading reports...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header">
          <h2>🔬 Reports & Evidence</h2>
          <p className="text-muted">Lab, imaging, and diagnostic reports for clinical review</p>
        </div>

        <div style={{ display: 'grid', gap: '14px', marginTop: '20px' }}>
          {reports.map((rep) => (
            <div key={rep.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className="badge badge-purple">{rep.report_type}</span>
                    <strong>{rep.title}</strong>
                  </div>
                  <p className="text-muted" style={{ marginTop: '6px', fontSize: '0.85rem' }}>
                    🏥 {rep.hospital_name} &nbsp;•&nbsp; 📅 {rep.date}
                  </p>
                  {rep.extracted_data?.abnormal_values?.map((av, i) => (
                    <div key={i} className="ocr-flag-box alert-warning" style={{ marginTop: '8px' }}>
                      ⚠ <strong>{av.parameter}</strong>: {av.value} (Ref: {av.reference}) — <span style={{ color: '#f44336' }}>{av.flag}</span>
                    </div>
                  ))}
                  {rep.extracted_data?.summary && (
                    <p style={{ marginTop: '8px', fontSize: '0.85rem', color: '#aaa' }}>
                      AI Summary: {rep.extracted_data.summary}
                    </p>
                  )}
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/doctor/clinical-workspace?patient_id=1`)}
                >
                  Open in Workspace
                </button>
              </div>
            </div>
          ))}
          {reports.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="text-muted">No reports uploaded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorReports;

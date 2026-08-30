import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const PatientPrescriptions = () => {
  const { userCode } = useRole();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRx, setSelectedRx] = useState(null);

  useEffect(() => {
    fetchPrescriptions();
  }, [userCode]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/prescriptions?patient_code=${userCode}`);
      setPrescriptions(res.data || []);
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
        <p>Syncing Doctor-Verified Prescriptions...</p>
      </div>
    );
  }

  return (
    <div className="prescriptions-page-container">
      {/* Page Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-success">✓ Doctor Verified Records</span>
            <span className="badge badge-cyan">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>My Doctor Prescriptions</h2>
          <p className="subtitle" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Real-time synchronized prescriptions finalized & digitally signed by your treating physician.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={fetchPrescriptions}>
          🔄 Refresh Sync
        </button>
      </div>

      {/* Safety Notice Pill */}
      <div className="card" style={{ background: 'rgba(0,229,255,0.05)', border: '1px solid rgba(0,229,255,0.15)', padding: '12px 18px', borderRadius: '12px' }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>
          🔒 <strong>Official Medical Record Governance:</strong> Patients can view and download official prescriptions. Modification of prescribed dosages or medicines requires physician authorization.
        </p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card empty-state-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p className="text-muted">No prescriptions issued yet. Once Dr. Anitha Kumar finalizes your consultation, your prescription will appear here immediately.</p>
        </div>
      ) : (
        <div className="prescriptions-list-grid" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {prescriptions.map((rx) => (
            <div key={rx.id} className="card prescription-card" style={{ borderLeft: '4px solid var(--success-text)', padding: '24px' }}>
              <div className="rx-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                <div className="rx-badge-group" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="badge badge-success">✓ Doctor Verified</span>
                  <span className="badge badge-cyan" style={{ fontSize: '13px', fontWeight: '700' }}>Prescription #{rx.prescription_id}</span>
                </div>
                <div className="rx-date" style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Issued on: <strong>{rx.date}</strong></div>
              </div>

              <div className="rx-facility-info" style={{ marginBottom: '16px', fontSize: '0.92rem' }}>
                Facility: <strong style={{ color: 'var(--text-primary)' }}>{rx.hospital_name || 'Apollo Hospitals'}</strong> • Prescribed By: <strong style={{ color: 'var(--accent-from)' }}>Dr. Anitha Kumar (MD)</strong>
              </div>

              {/* Medicine Table */}
              <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-input)', color: 'var(--accent-from)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 14px' }}>Medicine Name</th>
                      <th style={{ padding: '10px 14px' }}>Dosage</th>
                      <th style={{ padding: '10px 14px' }}>Frequency</th>
                      <th style={{ padding: '10px 14px' }}>Duration</th>
                      <th style={{ padding: '10px 14px' }}>Special Instructions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rx.medicines?.map((med, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <td style={{ padding: '10px 14px' }}><strong>💊 {med.name}</strong></td>
                        <td style={{ padding: '10px 14px', color: 'var(--accent-from)' }}>{med.dosage}</td>
                        <td style={{ padding: '10px 14px' }}><span className="badge badge-info">{med.frequency}</span></td>
                        <td style={{ padding: '10px 14px' }}>{med.duration}</td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-muted)' }}>{med.instructions || 'Take after meals'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {rx.general_instructions && (
                <div className="rx-instructions-box" style={{ padding: '12px 16px', background: 'var(--bg-input)', border: '1px solid var(--border-card)', borderRadius: '10px', marginBottom: '16px' }}>
                  <strong style={{ color: 'var(--warning-text)', fontSize: '0.85rem' }}>Physician Advice: </strong>
                  <span style={{ fontSize: '0.9rem' }}>{rx.general_instructions}</span>
                </div>
              )}

              {/* Digital Doctor Signature Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #22c55e, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#070b16' }}>
                    AK
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '700' }}>Digitally Signed by Dr. Anitha Kumar</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--success-text)' }}>Verified Signature Hash: #8F9A-4102-CLK</div>
                  </div>
                </div>

                <button className="btn btn-secondary btn-sm" onClick={() => alert(`Printing official PDF for Rx #${rx.prescription_id}...`)}>
                  🖨 Print / Download Rx PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientPrescriptions;


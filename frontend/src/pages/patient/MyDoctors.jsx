import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const MyDoctors = () => {
  const { userCode } = useRole();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDoctor, setActiveDoctor] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, [userCode]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/patient/doctors');
      setDoctors(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading doctor profiles...</p></div>;

  return (
    <div className="card-container">
      {/* Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-purple">Care Team Registry</span>
            <span className="badge badge-cyan">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>🩺 My Doctors & Care Team</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Primary treating physicians, consulting specialists, and healthcare team.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => navigate('/patient/appointments')}>
          📅 Book Consultation
        </button>
      </div>

      {/* Doctor Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px', marginTop: '20px' }}>
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="card"
            style={{
              borderLeft: doc.id === 1 ? '4px solid var(--accent-from)' : '4px solid #8b5cf6',
              background: 'var(--bg-card)',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'center',
                  fontSize: '1.5rem',
                  color: '#070b16',
                  fontWeight: '800',
                  flexShrink: 0
                }}
              >
                👨‍⚕️
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>{doc.name}</h3>
                  {doc.id === 1 && <span className="badge badge-success">Primary Physician</span>}
                </div>

                <p style={{ color: 'var(--accent-from)', fontSize: '0.88rem', margin: '4px 0 8px', fontWeight: '600' }}>
                  {doc.specialization}
                </p>

                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  <span className="badge badge-info">{doc.department}</span>
                  <span className="badge badge-purple">{doc.hospital}</span>
                </div>

                <div style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--bg-input)', border: '1px solid var(--border-card)', marginBottom: '12px' }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>NEXT APPOINTMENT</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--accent-from)', marginTop: '2px' }}>
                    {doc.next_appointment}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setActiveDoctor(doc)}>
                    👤 View Profile
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate('/patient/appointments')}>
                    Book Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Doctor Profile Modal */}
      {activeDoctor && (
        <div className="modal-backdrop" onClick={() => setActiveDoctor(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Doctor Profile & Credentials</h3>
              <button className="close-btn" onClick={() => setActiveDoctor(null)}>✕</button>
            </div>

            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>
                  👨‍⚕️
                </div>
                <div>
                  <h4>{activeDoctor.name}</h4>
                  <p style={{ color: 'var(--accent-from)', fontSize: '0.9rem' }}>{activeDoctor.specialization}</p>
                  <span className="badge badge-success">Doctor Verified Relationship</span>
                </div>
              </div>

              <div className="detail-row"><span className="lbl">Hospital / Facility:</span><span className="val">{activeDoctor.hospital}</span></div>
              <div className="detail-row"><span className="lbl">Department:</span><span className="val">{activeDoctor.department}</span></div>
              <div className="detail-row"><span className="lbl">Medical License ID:</span><span className="val">MCI-TN-84920</span></div>
              <div className="detail-row"><span className="lbl">OPD Contact Desk:</span><span className="val">{activeDoctor.contact || '+91 44 2829 0200'}</span></div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setActiveDoctor(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => { setActiveDoctor(null); navigate('/patient/appointments'); }}>Book Appointment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyDoctors;


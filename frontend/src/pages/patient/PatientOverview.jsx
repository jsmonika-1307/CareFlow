import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const PatientOverview = () => {
  const { userCode, actorName } = useRole();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'apt' | 'report' | 'doc' | 'rx' | 'intake' | null

  useEffect(() => {
    fetchOverview();
  }, [userCode]);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/overview?patient_code=${userCode}`);
      setData(res.data);
    } catch (err) {
      console.error('Error fetching patient overview:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading your health portal...</p>
      </div>
    );
  }

  const { patient, next_appointment, latest_report, latest_prescription, current_doctor } = data || {};

  return (
    <div className="patient-portal-container">
      {/* Patient Profile Summary Header Banner */}
      <div className="card welcome-banner" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="welcome-content" style={{ width: '100%' }}>
          <div className="welcome-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h2 className="welcome-username-heading">
                {patient?.name || actorName || 'Patient'} 👋
              </h2>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px', flexWrap: 'wrap' }}>
                <span className="badge badge-cyan">ID: {patient?.patient_id || userCode || 'CF-P'}</span>
                {patient?.age ? <span className="badge badge-info">Age: {patient.age} yrs</span> : null}
                {patient?.gender ? <span className="badge badge-info">Gender: {patient.gender}</span> : null}
                {patient?.blood_group ? <span className="badge badge-danger">Blood: {patient.blood_group}</span> : null}
                <span className="badge badge-success">Hospital: {patient?.hospital_name || 'Apollo Hospitals'}</span>
                <span className="badge badge-purple">Doctor: {current_doctor?.name || 'Assigned OPD Physician'}</span>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => navigate('/patient/intake')}>
                🎙 Start AI Health Intake
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/patient/reports')}>
                📄 Upload Report
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/patient/appointments')}>
                📅 Book Appointment
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Dashboard KPI Cards Row Grid */}
      <div className="patient-cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        {/* Card 1: Next Appointment */}
        <div className="card overview-interactive-card" onClick={() => next_appointment ? setActiveModal('apt') : navigate('/patient/appointments')}>
          <div className="card-top-icon icon-cyan">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div className="card-category">NEXT APPOINTMENT</div>
          <h3 className="card-primary-txt">{next_appointment ? next_appointment.doctor : 'No Appointments'}</h3>
          <p className="card-sub-txt">{next_appointment ? `${next_appointment.date} • ${next_appointment.time}` : 'Schedule consultation'}</p>
          <div className="card-footer-pill">
            <span>{next_appointment ? next_appointment.hospital : 'Apollo OPD'}</span>
            <span className="card-action-link">{next_appointment ? 'Details →' : 'Book →'}</span>
          </div>
        </div>

        {/* Card 2: Latest Report */}
        <div className="card overview-interactive-card" onClick={() => latest_report ? setActiveModal('report') : navigate('/patient/reports')}>
          <div className="card-top-icon icon-amber">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <div className="card-category">LATEST REPORT</div>
          <h3 className="card-primary-txt">{latest_report ? latest_report.title : 'No Reports Uploaded'}</h3>
          <p className="card-sub-txt">{latest_report ? `Uploaded ${latest_report.date}` : 'Upload lab or scan PDF'}</p>
          <div className="card-footer-pill">
            <span className="text-amber">{latest_report ? 'AI OCR Analyzed' : 'OCR Ready'}</span>
            <span className="card-action-link">{latest_report ? 'Inspect →' : 'Upload →'}</span>
          </div>
        </div>

        {/* Card 3: Current Prescription */}
        <div className="card overview-interactive-card" onClick={() => latest_prescription ? setActiveModal('rx') : navigate('/patient/prescriptions')}>
          <div className="card-top-icon icon-purple">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.5 20.4l-7.9-7.9c-1.8-1.8-1.8-4.7 0-6.5l0 0c1.8-1.8 4.7-1.8 6.5 0l7.9 7.9" />
              <path d="M16 8l-2 2" />
            </svg>
          </div>
          <div className="card-category">CURRENT PRESCRIPTION</div>
          <h3 className="card-primary-txt">{latest_prescription ? `Rx #${latest_prescription.prescription_id}` : 'No Prescriptions'}</h3>
          <p className="card-sub-txt">{latest_prescription ? `${latest_prescription.medicines?.length || 0} Prescribed Meds` : 'Pending doctor consultation'}</p>
          <div className="card-footer-pill">
            <span className={latest_prescription ? 'text-green' : 'text-muted'}>{latest_prescription ? 'Doctor Verified ✓' : 'Awaiting OPD'}</span>
            <span className="card-action-link">View Rx →</span>
          </div>
        </div>

        {/* Card 4: Health Story Status */}
        <div className="card overview-interactive-card" onClick={() => navigate('/patient/health-story')}>
          <div className="card-top-icon icon-green">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div className="card-category">HEALTH STORY STATUS</div>
          <h3 className="card-primary-txt">Health Story</h3>
          <p className="card-sub-txt">Evidence Timeline</p>
          <div className="card-footer-pill">
            <span className="text-cyan">CareFlow Verified</span>
            <span className="card-action-link">Timeline →</span>
          </div>
        </div>

        {/* Card 5: Intake Progress */}
        <div className="card overview-interactive-card" onClick={() => navigate('/patient/intake')}>
          <div className="card-top-icon icon-cyan">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20v-6M6 20V10M18 20V4" />
            </svg>
          </div>
          <div className="card-category">INTAKE PROGRESS</div>
          <h3 className="card-primary-txt">Start AI Intake</h3>
          <p className="card-sub-txt">Speak / Type Symptoms</p>
          <div className="card-footer-pill">
            <span className="text-green">Interactive AI</span>
            <span className="card-action-link">Start →</span>
          </div>
        </div>
      </div>

      {/* Recent Case Taking Activity Dashboard Section */}
      <div className="card timeline-preview-card" style={{ marginTop: '20px' }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>Recent Case-Taking Activity</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/patient/health-story')}>
            Full Verified Health Story →
          </button>
        </div>
        <div className="activity-timeline-mini">
          {patient?.patient_id === 'CF-P1001' ? (
            <>
              <div className="timeline-mini-step" onClick={() => navigate('/patient/intake')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-cyan"></span>
                <div className="mini-step-info">
                  <strong>Voice Intake Structured by AI</strong>
                  <p>Breathlessness (5 days), Fever (1 day) captured & structured into clinical categories.</p>
                </div>
                <span className="mini-step-time">Today</span>
              </div>

              <div className="timeline-mini-step" onClick={() => navigate('/patient/reports')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-amber"></span>
                <div className="mini-step-info">
                  <strong>Report Extraction (CBC Panel)</strong>
                  <p>Hemoglobin 10.2 g/dL flagged as low. Fasting Glucose 148 mg/dL extracted via OCR.</p>
                </div>
                <span className="mini-step-time">Today</span>
              </div>

              <div className="timeline-mini-step" onClick={() => navigate('/patient/health-story')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-purple"></span>
                <div className="mini-step-info">
                  <strong>Timeline Update & Conflict Resolved</strong>
                  <p>New medical event added to story. Penicillin allergy confirmed from hospital records.</p>
                </div>
                <span className="mini-step-time">Today</span>
              </div>

              <div className="timeline-mini-step" onClick={() => navigate('/patient/prescriptions')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-green"></span>
                <div className="mini-step-info">
                  <strong>Doctor Verification & Prescription Finalized</strong>
                  <p>Dr. Anitha Kumar verified clinical facts & finalized Rx #RX-101 (Paracetamol, Metformin, Amlodipine).</p>
                </div>
                <span className="mini-step-time">Today</span>
              </div>
            </>
          ) : (
            <>
              <div className="timeline-mini-step" onClick={() => navigate('/patient/intake')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-cyan"></span>
                <div className="mini-step-info">
                  <strong>Account Registered & Consent Activated</strong>
                  <p>Patient profile initialized for {patient?.name || 'New Patient'}. Ready for AI Health Intake.</p>
                </div>
                <span className="mini-step-time">Today</span>
              </div>

              <div className="timeline-mini-step" onClick={() => navigate('/patient/intake')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-amber"></span>
                <div className="mini-step-info">
                  <strong>AI Health Intake Ready</strong>
                  <p>Click here to state your symptoms via Voice, Text, or Tap options.</p>
                </div>
                <span className="mini-step-time">Pending</span>
              </div>

              <div className="timeline-mini-step" onClick={() => navigate('/patient/reports')} style={{ cursor: 'pointer' }}>
                <span className="mini-step-dot dot-purple"></span>
                <div className="mini-step-info">
                  <strong>Medical Document OCR Upload</strong>
                  <p>Click here to upload your lab test PDFs or prescriptions for instant OCR extraction.</p>
                </div>
                <span className="mini-step-time">Pending</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Detail Modals / Drawers */}
      {activeModal && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {activeModal === 'apt' && 'Appointment Details'}
                {activeModal === 'report' && 'Latest Report Analysis'}
                {activeModal === 'doc' && 'Primary Clinician Profile'}
                {activeModal === 'rx' && 'Verified Prescription Details'}
              </h3>
              <button className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
            </div>

            <div className="modal-body">
              {activeModal === 'apt' && (
                <div className="modal-detail-box">
                  <div className="detail-row">
                    <span className="lbl">Doctor:</span>
                    <span className="val">{next_appointment?.doctor || 'Dr. Anitha Kumar'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="lbl">Date & Time:</span>
                    <span className="val">{next_appointment?.date || 'Today'} at {next_appointment?.time || '10:30 AM'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="lbl">Facility:</span>
                    <span className="val">{next_appointment?.hospital || 'Apollo Hospitals, Chennai'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="lbl">Reason:</span>
                    <span className="val">{next_appointment?.reason || 'Follow-up consultation for breathlessness'}</span>
                  </div>
                </div>
              )}

              {activeModal === 'report' && (
                <div className="modal-detail-box">
                  <h4>{latest_report?.title || 'Complete Blood Count (CBC)'}</h4>
                  <p className="text-muted">Hospital: {latest_report?.hospital || 'Apollo Hospitals Lab'}</p>
                  <div className="ocr-flag-box alert-warning" style={{ margin: '12px 0', padding: '12px', borderRadius: '8px', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.3)' }}>
                    <strong>AI OCR Summary:</strong> {latest_report?.extracted_data?.summary || 'Mild anemia (Hb 10.2 g/dL) & elevated fasting glucose (148 mg/dL).'}
                  </div>
                  <small className="text-muted">⚠ AI-extracted information — Doctor verification required.</small>
                </div>
              )}

              {activeModal === 'rx' && (
                <div className="modal-detail-box">
                  <h4>Rx #{latest_prescription?.prescription_id || 'RX-101'}</h4>
                  <p className="text-muted">Verified by Dr. Anitha Kumar • Apollo Hospitals</p>
                  <table className="med-table" style={{ width: '100%', marginTop: '10px' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', color: 'var(--accent-cyan)', borderBottom: '1px solid var(--border-card)' }}>
                        <th style={{ padding: '8px' }}>Medicine</th>
                        <th style={{ padding: '8px' }}>Dosage</th>
                        <th style={{ padding: '8px' }}>Frequency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latest_prescription?.medicines?.map((m, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '8px' }}><strong>💊 {m.name}</strong></td>
                          <td style={{ padding: '8px' }}>{m.dosage}</td>
                          <td style={{ padding: '8px' }}>{m.frequency}</td>
                        </tr>
                      )) || (
                        <>
                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '8px' }}>💊 Paracetamol</td><td style={{ padding: '8px' }}>500 mg</td><td style={{ padding: '8px' }}>1-0-1</td></tr>
                          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}><td style={{ padding: '8px' }}>💊 Metformin</td><td style={{ padding: '8px' }}>500 mg</td><td style={{ padding: '8px' }}>1-0-1</td></tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
              <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

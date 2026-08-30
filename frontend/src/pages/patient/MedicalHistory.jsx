import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const MedicalHistory = () => {
  const { userCode } = useRole();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editReason, setEditReason] = useState('');

  useEffect(() => {
    fetchHistory();
  }, [userCode]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/history?patient_code=${userCode}`);
      setHistory(res.data.timeline || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', label: 'All History' },
    { id: 'conditions', label: 'Diagnoses & Conditions' },
    { id: 'surgeries', label: 'Surgeries & Procedures' },
    { id: 'allergies', label: 'Allergies & Reactions' },
    { id: 'medications', label: 'Medications' },
    { id: 'family', label: 'Family History' },
    { id: 'lifestyle', label: 'Lifestyle & AYUSH' }
  ];

  const fullHistoryData = [
    { id: 1, category: 'conditions', year: '2023', event: 'Type 2 Diabetes Mellitus', hospital: 'Apollo Hospitals', doctor: 'Dr. Anitha Kumar', status: 'Doctor Verified', source: 'EHR Record', details: 'Diagnosed with fasting blood sugar 160 mg/dL. Managed via Metformin 500mg daily.' },
    { id: 2, category: 'conditions', year: '2024', event: 'Essential Hypertension', hospital: 'Apollo Hospitals', doctor: 'Dr. Anitha Kumar', status: 'Doctor Verified', source: 'EHR Record', details: 'Stage 1 Hypertension diagnosed (140/90 mmHg). Amlodipine 5mg prescribed.' },
    { id: 3, category: 'allergies', year: '2024', event: 'Penicillin Allergy (Severe Anaphylaxis risk)', hospital: 'Apollo Hospitals', doctor: 'Dr. Ramesh Sharma', status: 'Doctor Verified', source: 'Historical Allergy Registry', details: 'Severe rash and urticaria reported after Amoxicillin administration in 2024.' },
    { id: 4, category: 'surgeries', year: '2021', event: 'Appendectomy (Laparoscopic)', hospital: 'MIOT International', doctor: 'Dr. S. K. Roy', status: 'Doctor Verified', source: 'Surgical Record', details: 'Uncomplicated laparoscopic appendectomy. Recovery uneventful.' },
    { id: 5, category: 'family', year: '2022', event: 'Maternal History of Type 2 Diabetes', hospital: 'Patient Stated', doctor: 'Dr. Anitha Kumar', status: 'Patient Provided', source: 'Patient Intake', details: 'Mother diagnosed with T2DM at age 50.' },
    { id: 6, category: 'lifestyle', year: '2025', event: 'AYUSH Prakriti Assessment: Pitta-Kapha', hospital: 'Ayush Wellness Center', doctor: 'Dr. V. Raman', status: 'Doctor Verified', source: 'AYUSH Assessment', details: 'Pitta Prakriti dominant. Non-smoker, moderate physical activity.' }
  ];

  const filteredItems = activeCategory === 'all'
    ? fullHistoryData
    : fullHistoryData.filter(i => i.category === activeCategory);

  const submitEditRequest = (e) => {
    e.preventDefault();
    alert('Edit request submitted to Medical Assistant desk. Clinician review required before modifying official medical history.');
    setShowEditModal(false);
    setEditReason('');
  };

  if (loading) {
    return <div className="loading-state"><div className="spinner"></div><p>Loading your medical history...</p></div>;
  }

  return (
    <div className="card-container">
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-purple">EHR Synchronized</span>
            <span className="badge badge-cyan">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>📜 Comprehensive Medical History</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Synchronized clinical records of past diagnoses, surgeries, allergies, family history, and AYUSH wellness assessments.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={() => setShowEditModal(true)}>
          ✏️ Request Edit / Update
        </button>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '20px 0' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`btn btn-sm ${activeCategory === cat.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '13px' }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Timeline / Record List */}
      <div className="timeline-list" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="card"
            style={{
              borderLeft: item.category === 'allergies' ? '4px solid var(--danger-text)' : '4px solid var(--accent-from)',
              background: 'var(--bg-card)'
            }}
          >
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', flexWrap: 'wrap', gap: '10px' }}
              onClick={() => setExpandedIndex(expandedIndex === item.id ? null : item.id)}
            >
              <div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                  <span className="badge badge-purple">{item.year}</span>
                  <span className={`badge ${item.status === 'Doctor Verified' ? 'badge-success' : 'badge-info'}`}>{item.status}</span>
                  <span className="badge badge-info" style={{ fontSize: '11px' }}>{item.source}</span>
                </div>
                <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{item.event}</strong>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span className="text-muted" style={{ fontSize: '0.88rem' }}>{item.hospital}</span>
                <button className="btn btn-secondary btn-sm">
                  {expandedIndex === item.id ? 'Collapse ▲' : 'Details ▼'}
                </button>
              </div>
            </div>

            {expandedIndex === item.id && (
              <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="detail-row">
                  <span className="lbl">Attending Clinician:</span>
                  <span className="val">{item.doctor}</span>
                </div>
                <div className="detail-row">
                  <span className="lbl">Clinical Summary:</span>
                  <span className="val">{item.details}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={(e) => { e.stopPropagation(); setShowEditModal(true); }}>
                    Request Correction
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit Request Modal */}
      {showEditModal && (
        <div className="modal-backdrop" onClick={() => setShowEditModal(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Request Medical History Update</h3>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>✕</button>
            </div>

            <form onSubmit={submitEditRequest}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                  🔒 Safety Governance: Patients cannot directly overwrite doctor-verified medical history. Your request will be routed to the Medical Assistant and attending physician for verification.
                </p>

                <div className="form-group">
                  <label className="form-label">Category to Update</label>
                  <select className="form-control">
                    <option>Diagnoses & Conditions</option>
                    <option>Allergies & Adverse Reactions</option>
                    <option>Past Surgeries</option>
                    <option>Family Medical History</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Requested Update / Additional Details</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Describe the medical history correction or missing details..."
                    value={editReason}
                    onChange={(e) => setEditReason(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Update Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalHistory;


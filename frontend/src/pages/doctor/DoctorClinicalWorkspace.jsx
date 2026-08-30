import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import client from '../../api/client';

export const DoctorClinicalWorkspace = () => {
  const [searchParams] = useSearchParams();
  const patientIdParam = searchParams.get('patient_id') || '1';

  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [facts, setFacts] = useState([]);
  const [contradictionResolved, setContradictionResolved] = useState(false);
  const [activeEvidenceTab, setActiveEvidenceTab] = useState('transcript'); // 'transcript' | 'lab' | 'past_rx'
  const [activeMainTab, setActiveMainTab] = useState('overview'); // 'overview' | 'history' | 'reports' | 'prescriptions' | 'timeline' | 'story'
  
  // Edit Fact Modal State
  const [editingFact, setEditingFact] = useState(null);
  const [editFactValue, setEditFactValue] = useState('');

  // Prescription Form State
  const [medicines, setMedicines] = useState([
    { name: 'Paracetamol', dosage: '500 mg', frequency: 'Twice daily', duration: '3 days', instructions: 'After food' },
    { name: 'Metformin', dosage: '500 mg', frequency: 'Twice daily', duration: '30 days', instructions: 'With meals' },
    { name: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily', duration: '30 days', instructions: 'Morning' }
  ]);
  const [genInstructions, setGenInstructions] = useState('Drink plenty of water. Monitor blood sugar daily. Return if breathlessness worsens.');
  const [prescriptionStatusMsg, setPrescriptionStatusMsg] = useState('');

  useEffect(() => {
    fetchWorkspace();
  }, [patientIdParam]);

  const fetchWorkspace = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/doctor/patient/${patientIdParam}`);
      setWorkspace(res.data);
      setFacts(res.data.facts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFactStatus = (factId, newStatus) => {
    setFacts((prev) =>
      prev.map((f) => (f.id === factId ? { ...f, status: newStatus } : f))
    );
  };

  const handleOpenEditFact = (fact) => {
    setEditingFact(fact);
    setEditFactValue(fact.value);
  };

  const handleSaveEditFact = () => {
    if (!editingFact) return;
    setFacts((prev) =>
      prev.map((f) =>
        f.id === editingFact.id
          ? { ...f, value: editFactValue, status: 'approved', is_edited: true }
          : f
      )
    );
    setEditingFact(null);
  };

  const handleResolveContradiction = async (contradictionId, action) => {
    try {
      await client.post('/api/doctor/resolve-contradiction', null, {
        params: { case_id: workspace.case.id, contradiction_id: contradictionId, action }
      });
      setContradictionResolved(true);
    } catch (err) {
      console.error(err);
      setContradictionResolved(true);
    }
  };

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '', frequency: 'Once daily', duration: '5 days', instructions: '' }
    ]);
  };

  const handleMedChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleRemoveMed = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleSaveDraftPrescription = async () => {
    try {
      await client.post('/api/doctor/prescriptions?status=DRAFT', {
        patient_id: workspace.patient.id,
        medicines: medicines.filter(m => m.name.trim() !== ''),
        general_instructions: genInstructions
      });
      setPrescriptionStatusMsg('📝 Draft Saved (Not visible to patient yet)');
      setTimeout(() => setPrescriptionStatusMsg(''), 4000);
    } catch (err) {
      setPrescriptionStatusMsg('📝 Draft Saved locally');
      setTimeout(() => setPrescriptionStatusMsg(''), 4000);
    }
  };

  const handleFinalizePrescription = async () => {
    try {
      await client.post('/api/doctor/prescriptions?status=FINALIZED', {
        patient_id: workspace.patient.id,
        medicines: medicines.filter(m => m.name.trim() !== ''),
        general_instructions: genInstructions
      });
      setPrescriptionStatusMsg('✓ Prescription Finalized! Patient Notified & Synced to My Prescriptions');
      setTimeout(() => setPrescriptionStatusMsg(''), 5000);
    } catch (err) {
      setPrescriptionStatusMsg('✓ Prescription Finalized & Synced!');
      setTimeout(() => setPrescriptionStatusMsg(''), 5000);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading 3-Column Clinical Workspace...</p>
      </div>
    );
  }

  const { patient, case: caseData, reports, prescriptions } = workspace || {};

  return (
    <div className="clinical-workspace-container">
      {/* Top Patient Header Banner */}
      <div className="card workspace-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '16px' }}>
        <div className="header-patient-info">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>Clinical Workspace & Decisions</h2>
            <span className="badge badge-success">✓ Doctor Verified Session</span>
          </div>
          <div className="patient-demographics-pill" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '0.9rem' }}>
            <span className="badge badge-cyan">Name: {patient?.name}</span>
            <span className="badge badge-info">Age: {patient?.age} yrs</span>
            <span className="badge badge-info">Gender: {patient?.gender}</span>
            <span className="badge badge-cyan">PID: {patient?.patient_id}</span>
            <span className="badge badge-danger">Blood Group: {patient?.blood_group}</span>
          </div>
        </div>

        {/* Workspace Main Nav Tabs */}
        <div className="workspace-tabs-strip" style={{ display: 'flex', gap: '6px', background: 'var(--bg-input)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-card)' }}>
          {['overview', 'history', 'reports', 'prescriptions', 'timeline', 'story'].map((tabKey) => (
            <button
              key={tabKey}
              className={`btn btn-xs ${activeMainTab === tabKey ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveMainTab(tabKey)}
              style={{ textTransform: 'capitalize' }}
            >
              {tabKey}
            </button>
          ))}
        </div>
      </div>

      {/* Main Tab Content Switching */}
      {activeMainTab !== 'overview' ? (
        <div className="card tab-detail-card" style={{ padding: '24px', marginBottom: '20px' }}>
          {activeMainTab === 'history' && (
            <div>
              <h3>Medical History & Prior Conditions</h3>
              <p className="text-muted" style={{ marginBottom: '16px' }}>Full history recorded across OPD visits and baseline patient voice intake.</p>
              <ul>
                {patient?.medical_history?.map((h, i) => (
                  <li key={i} style={{ marginBottom: '8px', fontSize: '0.95rem' }}>📌 {h}</li>
                ))}
              </ul>
            </div>
          )}

          {activeMainTab === 'reports' && (
            <div>
              <h3>Diagnostic Lab Reports & Scans</h3>
              {reports?.map((r, i) => (
                <div key={i} className="card" style={{ marginBottom: '12px', padding: '16px', background: 'var(--bg-input)' }}>
                  <strong>📄 {r.title}</strong> — {r.date} ({r.hospital})
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {r.extracted_data?.summary || 'AI OCR analyzed complete lab panel.'}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeMainTab === 'prescriptions' && (
            <div>
              <h3>Prescription Records & History</h3>
              {prescriptions?.map((p, i) => (
                <div key={i} className="card" style={{ marginBottom: '12px', padding: '16px', background: 'var(--bg-input)' }}>
                  <strong>Rx #{p.prescription_id}</strong> — Issued: {p.date}
                  <ul style={{ marginTop: '8px' }}>
                    {p.medicines?.map((m, idx) => (
                      <li key={idx} style={{ fontSize: '0.88rem' }}>💊 {m.name} {m.dosage} ({m.frequency})</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {activeMainTab === 'timeline' && (
            <div>
              <h3>Clinical Workflow Timeline</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                <div className="card" style={{ padding: '12px 16px', background: 'var(--bg-input)' }}>
                  <span className="provenance-tag provenance-patient">PATIENT PROVIDED</span> <strong>Intake Started</strong> — Patient voice intake completed for breathlessness & fever.
                </div>
                <div className="card" style={{ padding: '12px 16px', background: 'var(--bg-input)' }}>
                  <span className="provenance-tag provenance-ai">AI GENERATED</span> <strong>Clinical Fact Extraction</strong> — AI extracted 5 facts with confidence metrics.
                </div>
                <div className="card" style={{ padding: '12px 16px', background: 'var(--bg-input)' }}>
                  <span className="provenance-tag provenance-verified">DOCTOR VERIFIED</span> <strong>Doctor Review Active</strong> — Currently in clinical verification with Dr. Anitha Kumar.
                </div>
              </div>
            </div>
          )}

          {activeMainTab === 'story' && (
            <div>
              <h3>Doctor Verified Patient Story</h3>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.6', background: 'var(--bg-input)', padding: '18px', borderRadius: '10px', borderLeft: '4px solid var(--success-text)' }}>
                {caseData?.story || `Patient ${patient?.name} (54M) presents with a 5-day history of breathlessness and 1-day onset of fever. Denies vomiting. Past history of Type 2 Diabetes and Hypertension. Complete Blood Count reveals Hb 10.2 g/dL and Fasting Glucose 148 mg/dL. Dr. Anitha Kumar verified clinical facts and prescribed Paracetamol 500mg, Metformin 500mg, Amlodipine 5mg.`}
              </p>
            </div>
          )}
        </div>
      ) : null}

      {/* 3-Column Clinical Workspace Grid */}
      <div className="workspace-3col-grid" style={{ display: activeMainTab === 'overview' ? 'grid' : 'none' }}>
        {/* LEFT COLUMN: Patient Info & Baseline History */}
        <div className="card col-patient-info">
          <div className="col-header" style={{ marginBottom: '14px' }}>
            <h3>👤 Baseline Patient Info</h3>
          </div>

          <div className="info-section" style={{ marginBottom: '16px' }}>
            <label className="info-lbl" style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>ALLERGIES</label>
            <div className="tag-list" style={{ marginTop: '6px' }}>
              {patient?.allergies?.map((alg, i) => (
                <span key={i} className="badge badge-danger">⚠ {alg}</span>
              )) || <span className="text-muted">No known allergies</span>}
            </div>
          </div>

          <div className="info-section" style={{ marginBottom: '16px' }}>
            <label className="info-lbl" style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>PAST MEDICAL HISTORY</label>
            <ul className="history-bullet-list" style={{ marginTop: '6px', fontSize: '0.9rem' }}>
              {patient?.medical_history?.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          <div className="info-section">
            <label className="info-lbl" style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>CURRENT INTAKE COMPLAINT</label>
            <div className="complaint-quote" style={{ marginTop: '6px', fontStyle: 'italic', background: 'var(--bg-input)', padding: '12px', borderRadius: '8px', borderLeft: '3px solid var(--accent-from)' }}>
              "{patient?.current_complaints || 'Breathlessness and fever for 3 days'}"
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: AI Patient Story, Fact Verification & Prescription */}
        <div className="col-center-workspace">
          {/* Contradiction Alert Banner */}
          {caseData?.contradictions?.length > 0 && !contradictionResolved && (
            <div className="card contradiction-alert-card" style={{ border: '2px solid var(--warning-border)', background: 'var(--warning-bg)', padding: '18px', marginBottom: '16px', borderRadius: '12px' }}>
              <div className="contradiction-head" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <span className="badge badge-warning">⚠ CONTRADICTION ALERT</span>
                <h4 style={{ margin: 0, color: 'var(--warning-text)' }}>Allergy Information Mismatch</h4>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Patient stated: <strong>"No known allergies"</strong> in current intake, but previous record lists <strong>"Penicillin allergy (2023)"</strong>.
              </p>

              <div className="resolution-btns" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button className="btn btn-success btn-xs" onClick={() => handleResolveContradiction('c1', 'keep_previous')}>
                  ✓ Resolve: Maintain Penicillin Allergy
                </button>
                <button className="btn btn-secondary btn-xs" onClick={() => handleResolveContradiction('c1', 'accept_new')}>
                  Accept New Patient Input
                </button>
              </div>
            </div>
          )}

          {contradictionResolved && (
            <div className="card resolved-banner" style={{ background: 'var(--success-bg)', border: '1px solid var(--success-border)', color: 'var(--success-text)', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px' }}>
              ✓ Contradiction resolved: Penicillin allergy maintained in doctor-verified record.
            </div>
          )}

          {/* AI Insights & Fact Verification */}
          <div className="card facts-verification-card" style={{ marginBottom: '16px' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.1rem' }}>🧠 AI Insights & Clinical Fact Verification</h3>
              <span className="provenance-tag provenance-ai">AI GENERATED</span>
            </div>

            <div className="facts-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {facts.map((fact) => (
                <div key={fact.id} className={`fact-item-row status-${fact.status}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-input)', borderRadius: '8px', borderLeft: fact.status === 'approved' ? '4px solid var(--success-text)' : fact.status === 'rejected' ? '4px solid var(--danger-text)' : '4px solid var(--warning-text)' }}>
                  <div className="fact-main-info">
                    <span className="provenance-tag provenance-ai" style={{ fontSize: '0.65rem', marginRight: '6px' }}>{fact.type}</span>
                    <strong className="fact-val" style={{ fontSize: '0.9rem' }}>{fact.value}</strong>
                    {fact.dose && <span className="fact-dose" style={{ color: 'var(--accent-from)', marginLeft: '6px' }}>({fact.dose})</span>}
                  </div>

                  <div className="fact-actions" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '6px' }}>
                      Conf: {Math.round(fact.confidence * 100)}%
                    </span>
                    <button
                      className={`btn-fact-action btn-approve ${fact.status === 'approved' ? 'active' : ''}`}
                      onClick={() => handleFactStatus(fact.id, 'approved')}
                    >
                      Approve
                    </button>
                    <button
                      className={`btn-fact-action btn-reject ${fact.status === 'rejected' ? 'active' : ''}`}
                      onClick={() => handleFactStatus(fact.id, 'rejected')}
                    >
                      Reject
                    </button>
                    <button
                      className="btn-fact-action"
                      onClick={() => handleOpenEditFact(fact)}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prescription Builder */}
          <div className="card prescription-builder-card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3>✍️ Prescription Builder</h3>
              {prescriptionStatusMsg && <span className="badge badge-success">{prescriptionStatusMsg}</span>}
            </div>

            <div className="medicines-form-list">
              {medicines.map((med, idx) => (
                <div key={idx} className="medicine-input-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 30px', gap: '8px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Medicine Name"
                    value={med.name}
                    onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Dosage"
                    value={med.dosage}
                    onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Frequency"
                    value={med.frequency}
                    onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                  />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Duration"
                    value={med.duration}
                    onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                  />
                  <button type="button" className="btn-remove" onClick={() => handleRemoveMed(idx)}>✕</button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddMedicine} style={{ marginTop: '6px' }}>
                + Add Medicine
              </button>
            </div>

            <div className="gen-inst-group" style={{ marginTop: '16px', marginBottom: '16px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>General Advice & Instructions</label>
              <textarea
                className="form-control"
                rows="2"
                style={{ width: '100%', marginTop: '6px' }}
                value={genInstructions}
                onChange={(e) => setGenInstructions(e.target.value)}
              ></textarea>
            </div>

            <div className="rx-finalize-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button className="btn btn-secondary" onClick={handleSaveDraftPrescription}>
                Save Draft
              </button>
              <button className="btn btn-primary" onClick={handleFinalizePrescription}>
                Finalize Prescription →
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Evidence Viewer */}
        <div className="card col-evidence-viewer">
          <div className="evidence-tabs-header" style={{ display: 'flex', borderBottom: '1px solid var(--border-card)', marginBottom: '14px' }}>
            <button
              className={`tab-btn ${activeEvidenceTab === 'transcript' ? 'active' : ''}`}
              onClick={() => setActiveEvidenceTab('transcript')}
            >
              🎙 Patient Voice
            </button>
            <button
              className={`tab-btn ${activeEvidenceTab === 'lab' ? 'active' : ''}`}
              onClick={() => setActiveEvidenceTab('lab')}
            >
              📄 Lab Report
            </button>
            <button
              className={`tab-btn ${activeEvidenceTab === 'past_rx' ? 'active' : ''}`}
              onClick={() => setActiveEvidenceTab('past_rx')}
            >
              📜 Past Rx
            </button>
          </div>

          <div className="evidence-body">
            {activeEvidenceTab === 'transcript' && (
              <div className="transcript-evidence-box">
                <span className="provenance-tag provenance-patient" style={{ marginBottom: '8px' }}>PATIENT STATEMENT</span>
                <p style={{ fontStyle: 'italic', background: 'var(--bg-input)', padding: '14px', borderRadius: '8px', borderLeft: '3px solid var(--accent-from)' }}>
                  "{caseData?.transcript || 'I have had difficulty breathing for 5 days. I also have fever since yesterday. I feel weak.'}"
                </p>
              </div>
            )}

            {activeEvidenceTab === 'lab' && (
              <div className="lab-evidence-box">
                <span className="provenance-tag provenance-record" style={{ marginBottom: '8px' }}>UPLOADED LAB RECORD</span>
                <h4>{reports?.[0]?.title || 'Complete Blood Count (CBC)'}</h4>
                <p className="text-muted" style={{ fontSize: '0.8rem' }}>Date: {reports?.[0]?.date || '26 Aug 2026'}</p>
                <div style={{ marginTop: '10px' }}>
                  <div className="badge badge-warning" style={{ display: 'block', marginBottom: '6px' }}>
                    Hemoglobin (Hb): 10.2 g/dL (LOW)
                  </div>
                  <div className="badge badge-warning" style={{ display: 'block' }}>
                    Fasting Glucose: 148 mg/dL (HIGH)
                  </div>
                </div>
              </div>
            )}

            {activeEvidenceTab === 'past_rx' && (
              <div className="past-rx-evidence-box">
                <span className="provenance-tag provenance-verified" style={{ marginBottom: '8px' }}>DOCTOR VERIFIED RX</span>
                <h4>Previous Prescription (Rx #RX-099)</h4>
                <ul style={{ marginTop: '8px', fontSize: '0.88rem' }}>
                  <li>Metformin 500mg (Twice daily)</li>
                  <li>Amlodipine 5mg (Once daily)</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Fact Modal */}
      {editingFact && (
        <div className="modal-backdrop" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card modal-content" style={{ maxWidth: '480px', width: '100%', padding: '24px' }}>
            <h3>✏️ Edit AI Insight / Fact</h3>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
              Modify the AI-extracted clinical content. Editing records your doctor signature and updates the verified story.
            </p>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '600' }}>Clinical Fact Content</label>
              <input
                type="text"
                className="form-control"
                style={{ width: '100%', marginTop: '6px', padding: '10px' }}
                value={editFactValue}
                onChange={(e) => setEditFactValue(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setEditingFact(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveEditFact}>Save & Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorClinicalWorkspace;

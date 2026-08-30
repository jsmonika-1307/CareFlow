import React, { useState } from 'react';
import client from '../../api/client';

export const AssistPatientModal = ({ patient, onClose, onUpdate }) => {
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [actionLog, setActionLog] = useState('');

  const handleAction = async (actionType) => {
    try {
      await client.post(`/api/assistant/queue/${patient.id}/action?action=assist`);
      setActionLog(`✓ Action "${actionType}" triggered for ${patient.patient_name}. Queue marked as ASSISTED.`);
      setTimeout(() => {
        onUpdate();
      }, 1200);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content-card modal-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🧑⚕️ Assist Patient: {patient.patient_name}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="patient-assist-summary">
            <div>Token: <strong>{patient.token_number}</strong> • Patient ID: <strong>{patient.patient_id}</strong></div>
            <div>Current Intake Progress: <strong>{patient.intake_progress}%</strong></div>
          </div>

          {actionLog && <div className="success-banner">{actionLog}</div>}

          <div className="assist-options-list">
            {/* Language Selection */}
            <div className="assist-option-box">
              <label>1. Change AI Interaction Language</label>
              <select className="form-control" value={selectedLang} onChange={(e) => setSelectedLang(e.target.value)}>
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">Hindi (हिंदी)</option>
                <option value="ta-IN">Tamil (தமிழ்)</option>
                <option value="te-IN">Telugu (తెలుగు)</option>
              </select>
              <button className="btn btn-secondary btn-sm" onClick={() => handleAction(`Switched Language to ${selectedLang}`)}>
                Apply Language
              </button>
            </div>

            {/* Voice Capture Guidance */}
            <div className="assist-option-box">
              <label>2. Voice Intake Assistance</label>
              <p className="assist-desc">Help elderly or low-literacy patients record voice answers.</p>
              <button className="btn btn-secondary btn-sm" onClick={() => handleAction('Triggered Guided Voice Mode')}>
                🎙 Start Guided Voice Capture
              </button>
            </div>

            {/* Document Upload Guidance */}
            <div className="assist-option-box">
              <label>3. Document & Report Upload</label>
              <p className="assist-desc">Upload paper prescriptions or lab reports on behalf of the patient.</p>
              <button className="btn btn-secondary btn-sm" onClick={() => handleAction('Document Upload Help Initiated')}>
                📄 Upload Reports for Patient
              </button>
            </div>

            {/* Flag Technical Issues */}
            <div className="assist-option-box">
              <label>4. Technical Problem Flag</label>
              <button className="btn btn-warning btn-sm" onClick={() => handleAction('Flagged Technical Assistance Needed')}>
                🚨 Flag Tech Difficulty
              </button>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

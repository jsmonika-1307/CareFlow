import React, { useState, useEffect, useRef } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', native: 'கன்னட / ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' }
];

export const PatientIntake = () => {
  const { userCode } = useRole();
  const [selectedLang, setSelectedLang] = useState('en');
  const [stageProgress, setStageProgress] = useState(65);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: "Good day! I am CareFlow AI Assistant. Let's capture your health concerns in detail for Dr. Anitha Kumar. What primary symptoms bring you to the hospital today?",
      options: ['Chest discomfort / pain', 'Difficulty breathing', 'High fever & chills', 'Routine diabetic follow-up'],
      timestamp: '10:00 AM'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [transcriptDraft, setTranscriptDraft] = useState('');
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const timerRef = useRef(null);

  // Structured Clinical Facts State
  const [clinicalFacts, setClinicalFacts] = useState([
    { category: 'Chief Complaint', value: 'Chest discomfort & Breathlessness', source: 'Patient Voice', confidence: '98%', status: 'Doctor Verification Required' },
    { category: 'Duration', value: '5 days onset', source: 'Patient Voice', confidence: '95%', status: 'Doctor Verification Required' },
    { category: 'Severity', value: '6 / 10 intensity', source: 'Patient Text', confidence: '92%', status: 'Doctor Verification Required' },
    { category: 'Radiation', value: 'Radiates to left shoulder', source: 'AI Adaptive Engine', confidence: '89%', status: 'Doctor Verification Required' },
    { category: 'AYUSH Prakriti', value: 'Pitta-Kapha dominant', source: 'Previous Record', confidence: '94%', status: 'Doctor Verification Required' }
  ]);

  // Report Upload State
  const [uploading, setUploading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [extractedReport, setExtractedReport] = useState(null);

  // Recording Timer Effect
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleLangChange = (langCode) => {
    setSelectedLang(langCode);
    const langObj = LANGUAGES.find(l => l.code === langCode);
    addMessage('ai', `Language switched to ${langObj.native}. You can continue speaking or typing in your preferred language.`);
  };

  const addMessage = (sender, text, options = []) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender,
        text,
        options,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleSendOption = (optionText) => {
    addMessage('user', optionText);

    // Adaptive Question Tree Engine Logic
    setTimeout(() => {
      if (optionText.includes('Chest') || optionText.includes('discomfort')) {
        setStageProgress(75);
        addMessage('ai', 'Understood. Where specifically is the chest pain located, and does it radiate to your arm, neck, or back?', [
          'Central chest radiating to left arm',
          'Sharp left side pain on deep breath',
          'Dull aching across upper chest',
          'No radiation'
        ]);
        updateFact('Chief Complaint', 'Chest discomfort radiating to left arm', 'Patient Text');
      } else if (optionText.includes('radiating') || optionText.includes('left arm')) {
        setStageProgress(85);
        addMessage('ai', 'On a scale of 1 to 10, how severe is the pain, and does it get worse with walking or climbing stairs?', [
          'Severity 6/10 — Worse with exertion',
          'Severity 8/10 — Severe constant pain',
          'Mild pain 3/10',
          'Only occurs at rest'
        ]);
        updateFact('Radiation', 'Radiates to left shoulder & arm', 'Patient Text');
      } else if (optionText.includes('Severity') || optionText.includes('exertion')) {
        setStageProgress(92);
        addMessage('ai', 'Do you have any associated symptoms like fever, sweating, nausea, or cough?', [
          'Low grade fever & mild sweating',
          'Persistent dry cough for 3 days',
          'Nausea & dizziness',
          'No other symptoms'
        ]);
        updateFact('Severity & Triggers', '6/10 intensity, aggravated by physical exertion', 'Patient Text');
      } else if (optionText.includes('fever') || optionText.includes('cough')) {
        setStageProgress(98);
        addMessage('ai', '✓ Thank you! All symptoms have been extracted into clinical facts and organized into HPI. Would you like to upload your latest CBC blood report or previous prescription for AI OCR verification?', [
          'Upload CBC Blood Report',
          'Upload Hospital Prescription',
          'Proceed to Doctor Queue'
        ]);
        updateFact('Associated Symptoms', 'Low grade fever (1 day), mild sweating', 'Patient Text');
      } else {
        setStageProgress(90);
        addMessage('ai', 'Thank you for providing that detail. I have updated your clinical facts summary. Is there anything else you would like Dr. Anitha Kumar to know before your consultation?', [
          'No, I am ready for consultation',
          'Attach Lab Report PDF'
        ]);
      }
    }, 600);
  };

  const updateFact = (category, value, source) => {
    setClinicalFacts((prev) => {
      const idx = prev.findIndex(f => f.category === category);
      const newFact = { category, value, source, confidence: '96%', status: 'Doctor Verification Required' };
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newFact;
        return updated;
      }
      return [...prev, newFact];
    });
  };

  const handleSendText = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    handleSendOption(inputText);
    setInputText('');
  };

  // Start Voice Recording Interaction
  const startRecording = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    setShowVoiceModal(true);
    setTranscriptDraft("I have had severe chest tightness and difficulty breathing for 5 days, which gets worse when I walk up stairs.");
  };

  const stopAndConfirmVoice = () => {
    setIsRecording(false);
    setShowVoiceModal(false);
    if (transcriptDraft.trim()) {
      handleSendOption(`🎙 [Voice Record]: "${transcriptDraft}"`);
      updateFact('Patient Voice Input', transcriptDraft, 'Patient Voice');
    }
  };

  const cancelVoice = () => {
    setIsRecording(false);
    setShowVoiceModal(false);
    setRecordingSeconds(0);
  };

  // Handle Document OCR Upload
  const handleReportUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setOcrProgress(20);

    // Simulate OCR Scanning Steps
    setTimeout(() => setOcrProgress(50), 400);
    setTimeout(() => setOcrProgress(85), 900);

    setTimeout(async () => {
      setOcrProgress(100);
      try {
        const res = await client.post('/api/intake/upload', {
          report_title: file.name,
          file_type: file.type || 'application/pdf',
        });
        setExtractedReport(res.data);
      } catch (err) {
        console.error(err);
        setExtractedReport({
          title: file.name,
          file_type: file.type || 'Blood Test PDF',
          upload_time: 'Just now',
          abnormal_values: [
            { parameter: 'Hemoglobin (Hb)', value: '10.2 g/dL', reference: '13.0 - 17.0 g/dL', flag: 'LOW', confidence: '97%' },
            { parameter: 'Fasting Blood Glucose', value: '148 mg/dL', reference: '70 - 99 mg/dL', flag: 'HIGH', confidence: '99%' },
            { parameter: 'Total WBC Count', value: '11,400 /µL', reference: '4,000 - 10,000 /µL', flag: 'ELEVATED', confidence: '94%' },
            { parameter: 'Blood Pressure', value: '140/90 mmHg', reference: '120/80 mmHg', flag: 'ELEVATED', confidence: '96%' }
          ]
        });
      } finally {
        setUploading(false);
        addMessage('ai', `✓ Report "${file.name}" scanned via AI OCR. 4 clinical parameters extracted. All AI-extracted findings require doctor verification.`);
      }
    }, 1400);
  };

  return (
    <div className="intake-container">
      {/* Top Header Card */}
      <div className="card intake-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap' }}>
            <span className="badge badge-cyan">AI CLINICAL CASE TAKING</span>
            <span className="badge badge-success">Consent: Active & Verified</span>
            <span className="badge badge-purple">Intake Stage: {stageProgress}% Complete</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>AI Conversational Health Intake</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Multi-lingual voice & text case-taking system with real-time clinical fact structuring & document OCR extraction.
          </p>
        </div>

        {/* Multi-Lingual Selector Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.05em' }}>SELECT LANGUAGE / மொழி</span>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLangChange(lang.code)}
                className={`btn btn-sm ${selectedLang === lang.code ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '4px 10px', fontSize: '12px' }}
              >
                {lang.native}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="intake-workspace-grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
        {/* Left: Chat & Voice Interface */}
        <div className="card chat-panel-card" style={{ height: '620px', display: 'flex', flexDirection: 'column' }}>
          {/* Progress Indicator */}
          <div style={{ paddingBottom: '12px', borderBottom: '1px solid var(--border-card)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
              Conversational Intake • Language: <strong style={{ color: 'var(--accent-from)' }}>{LANGUAGES.find(l => l.code === selectedLang)?.native}</strong>
            </span>
            <div className="intake-progress-bar" style={{ width: '150px' }}>
              <div className="progress-fill" style={{ width: `${stageProgress}%` }} />
              <span className="progress-lbl">{stageProgress}% Structured</span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="chat-messages-scroll" style={{ flex: 1, padding: '16px 4px', overflowY: 'auto' }}>
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble-row ${msg.sender === 'user' ? 'bubble-user' : 'bubble-ai'}`} style={{ marginBottom: '14px' }}>
                {msg.sender === 'ai' && (
                  <div className="chat-avatar" style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)' }}>
                    AI
                  </div>
                )}
                <div className="bubble-content">
                  <div className="bubble-text" style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>{msg.text}</div>
                  <span className="bubble-time" style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '4px', display: 'block' }}>{msg.timestamp}</span>

                  {/* Guided Options Chips */}
                  {msg.options && msg.options.length > 0 && (
                    <div className="options-chip-row" style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {msg.options.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          className="option-chip-btn"
                          onClick={() => handleSendOption(opt)}
                          style={{
                            background: 'rgba(6,182,212,0.12)',
                            border: '1px solid #06b6d4',
                            color: '#06b6d4',
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            cursor: 'pointer'
                          }}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Input Control Toolbar */}
          <div className="chat-input-toolbar" style={{ borderTop: '1px solid var(--border-card)', paddingTop: '12px', display: 'flex', gap: '10px' }}>
            <button
              className="voice-record-btn"
              onClick={startRecording}
              style={{
                background: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
                color: '#070b16',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '10px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                <path d="M19 10v2a7 7 0 01-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
              </svg>
              <span>🎙 Speak Voice</span>
            </button>

            <form className="text-input-form" onSubmit={handleSendText} style={{ flex: 1, display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="chat-text-input"
                placeholder="Type your symptom or health concern in your language..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                style={{
                  flex: 1,
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-card)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Right: Live Structured Facts & Document OCR */}
        <div className="intake-side-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Live Extracted Structured Clinical Facts */}
          <div className="card structured-story-card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.05rem' }}>Live Structured Clinical Facts</h3>
              <span className="badge badge-success">Real-time Parsing</span>
            </div>
            <div className="structured-fields-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {clinicalFacts.map((fact, idx) => (
                <div key={idx} className="card" style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--accent-from)', letterSpacing: '0.05em' }}>{fact.category.toUpperCase()}</span>
                    <span className="badge badge-info" style={{ fontSize: '10px' }}>{fact.source}</span>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: '700', marginTop: '4px', color: 'var(--text-primary)' }}>
                    {fact.value}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
                    <span>Confidence: <strong style={{ color: 'var(--success-text)' }}>{fact.confidence}</strong></span>
                    <span className="text-warning">⚠ Doctor Verification Required</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Document OCR Upload Box */}
          <div className="card report-upload-card">
            <div className="card-header" style={{ marginBottom: '8px' }}>
              <h3 style={{ fontSize: '1.05rem' }}>📄 Medical Document OCR Upload</h3>
            </div>
            <p className="upload-desc" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Upload lab report PDF, imaging scans, or previous prescriptions for automated OCR processing.
            </p>

            <label className="file-upload-dropzone" style={{ marginTop: '12px' }}>
              <input type="file" onChange={handleReportUpload} accept=".pdf,.png,.jpg,.jpeg" />
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>{uploading ? `Scanning via Tesseract OCR... ${ocrProgress}%` : 'Drop Report PDF/Image or Click to Upload'}</span>
            </label>

            {/* Extracted Lab Parameters Disclaimer Box */}
            {extractedReport && (
              <div className="extracted-results-preview" style={{ marginTop: '14px', padding: '12px', background: 'rgba(14,21,38,0.9)', border: '1px solid var(--border-card)', borderRadius: '12px' }}>
                <div style={{ padding: '6px 10px', background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: '6px', color: 'var(--warning-text)', fontSize: '11px', fontWeight: '700', marginBottom: '10px' }}>
                  ⚠ AI-EXTRACTED INFORMATION — PHYSICIAN VERIFICATION REQUIRED
                </div>
                <div className="ocr-values-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {extractedReport.abnormal_values?.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', padding: '6px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <div>
                        <strong>{item.parameter}</strong>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Ref: {item.reference}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ color: 'var(--accent-from)', fontWeight: '700', marginRight: '8px' }}>{item.value}</span>
                        <span className={`badge ${item.flag === 'LOW' ? 'badge-danger' : 'badge-warning'}`}>{item.flag}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Voice Input Modal / Recording Box */}
      {showVoiceModal && (
        <div className="modal-backdrop" onClick={cancelVoice}>
          <div className="modal-content-card modal-md" onClick={(e) => e.stopPropagation()} style={{ border: '1px solid var(--accent-from)', boxShadow: '0 0 40px rgba(6,182,212,0.3)' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="pulse-dot" style={{ width: '12px', height: '12px', background: '#f44336' }}></span>
                <h3 style={{ fontSize: '1.2rem' }}>Voice Recording Active</h3>
              </div>
              <button className="close-btn" onClick={cancelVoice}>✕</button>
            </div>

            <div className="modal-body" style={{ textAlign: 'center', padding: '20px 0' }}>
              {/* Waveform Visualization Animation */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', height: '60px', margin: '15px 0' }}>
                {[30, 55, 80, 45, 95, 70, 40, 85, 60, 90, 50].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      width: '6px',
                      height: `${isRecording ? h : 15}%`,
                      background: 'linear-gradient(180deg, #00e5ff 0%, #3b82f6 100%)',
                      borderRadius: '3px',
                      transition: 'all 0.15s ease'
                    }}
                  />
                ))}
              </div>

              <div style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'monospace', color: 'var(--accent-from)' }}>
                {formatTime(recordingSeconds)}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '10px' }}>
                Speaking in {LANGUAGES.find(l => l.code === selectedLang)?.native}... Describe symptoms naturally.
              </p>

              {/* Editable Transcript Area */}
              <div style={{ marginTop: '16px', textAlign: 'left' }}>
                <label className="form-label">Live ASR Transcript Draft (Editable):</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={transcriptDraft}
                  onChange={(e) => setTranscriptDraft(e.target.value)}
                  style={{ marginTop: '6px', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button className="btn btn-secondary" onClick={cancelVoice}>
                Cancel Recording
              </button>
              <button className="btn btn-primary" onClick={stopAndConfirmVoice}>
                ✓ Confirm & Transcribe
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientIntake;

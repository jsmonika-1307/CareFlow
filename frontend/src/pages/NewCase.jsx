import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';

export const NewCase = () => {
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [language, setLanguage] = useState('en-IN');
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // New patient modal state
  const [showNewPatientModal, setShowNewPatientModal] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientGender, setNewPatientGender] = useState('Male');
  const [newPatientTags, setNewPatientTags] = useState('Diabetic');

  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
    initSpeechRecognition();

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await client.get('/api/patients');
      setPatients(res.data);
      if (res.data.length > 0) {
        setSelectedPatientId(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load patients:', err);
    }
  };

  const initSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let final = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript + ' ';
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (final) {
          setTranscript((prev) => prev + final);
        }
        setInterimText(interim);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
      };

      recognitionRef.current = recognition;
    }
  };

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    if (recognitionRef.current) {
      recognitionRef.current.lang = newLang;
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech Recognition is not supported by your browser. Please type the transcript manually below.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    if (!newPatientName.trim()) return;
    try {
      const tagsArray = newPatientTags.split(',').map((t) => t.trim()).filter(Boolean);
      const res = await client.post('/api/patients', {
        name: newPatientName,
        age: parseInt(newPatientAge) || null,
        gender: newPatientGender,
        tags: tagsArray,
      });
      setPatients([res.data, ...patients]);
      setSelectedPatientId(res.data.id);
      setShowNewPatientModal(false);
      setNewPatientName('');
      setNewPatientAge('');
    } catch (err) {
      console.error('Failed to create patient:', err);
    }
  };

  const handleProcess = async () => {
    if (!selectedPatientId) {
      setError('Please select a patient.');
      return;
    }
    if (!transcript.trim()) {
      setError('Please speak or type a patient transcript.');
      return;
    }

    try {
      setProcessing(true);
      setError('');
      const res = await client.post('/api/process', {
        patient_id: parseInt(selectedPatientId),
        transcript: transcript,
        language: language,
      });

      // Navigate to Evidence Review with the processed case
      navigate('/evidence-review', { state: { caseId: res.data.case_id } });
    } catch (err) {
      console.error('Extraction failed:', err);
      setError(err.response?.data?.detail || 'Extraction failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  // Sample quick templates for demo
  const loadSampleTranscript = (type) => {
    if (type === 'arjun') {
      setTranscript(
        "I have been having fever for the past 3 days. I also have a severe headache since yesterday. " +
        "I have no vomiting but I do feel a bit nauseous. I have diabetes and I am on metformin 500mg twice a day. " +
        "I also take amlodipine 5mg once daily for my blood pressure. I feel very tired and weak."
      );
    } else if (type === 'sunita') {
      setTranscript(
        "My breathing problem has been getting worse for a week. I have chest tightness especially at night. " +
        "I have asthma and I use an inhaler. No fever. I have a dry cough for 3 days. " +
        "I feel dizzy when I walk fast. I take omeprazole 20mg in the morning."
      );
    } else if (type === 'vikram') {
      setTranscript(
        "I have stomach pain since two days. I had loose motions this morning. " +
        "I feel nauseous and I vomited twice last night. No fever. I have no previous medical history. " +
        "I took paracetamol 500mg last night."
      );
    }
  };

  return (
    <div className="new-case-container">
      <div className="card intake-card">
        <div className="card-header">
          <div>
            <h2>Patient Voice Intake & Clinical Speech Capture</h2>
            <p className="card-subtitle">Speak naturally in native language or type history. AI pipeline extracts symptoms, dates, and meds.</p>
          </div>
          <div className="sample-template-row">
            <span className="sample-label">Quick Demo Transcripts:</span>
            <button className="btn btn-secondary btn-xs" onClick={() => loadSampleTranscript('arjun')}>
              Fever & Meds (Arjun)
            </button>
            <button className="btn btn-secondary btn-xs" onClick={() => loadSampleTranscript('sunita')}>
              Asthma & Cough (Sunita)
            </button>
            <button className="btn btn-secondary btn-xs" onClick={() => loadSampleTranscript('vikram')}>
              Stomach Pain (Vikram)
            </button>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <div className="intake-form-grid">
          {/* Patient Selector */}
          <div className="form-group">
            <label className="form-label">Select Patient</label>
            <div className="patient-select-wrapper">
              <select
                className="form-select"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.age}y, {p.gender}) — {p.tags?.join(', ') || 'General'}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowNewPatientModal(true)}
              >
                + New Patient
              </button>
            </div>
          </div>

          {/* Language Selector */}
          <div className="form-group">
            <label className="form-label">Intake Speech Language (AYUSH Ready)</label>
            <select className="form-select" value={language} onChange={handleLanguageChange}>
              <option value="en-IN">English (India - Medical Lexicon)</option>
              <option value="hi-IN">Hindi (हिंदी - Bukhaar, Khasi, Sar Dard)</option>
              <option value="ta-IN">Tamil (தமிழ் - Kaaichal, Irumal)</option>
            </select>
          </div>
        </div>

        {/* Voice Recording Control Box */}
        <div className="mic-control-box">
          <button
            className={`mic-button ${isRecording ? 'recording' : ''}`}
            onClick={toggleRecording}
            type="button"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
              <path d="M19 10v2a7 7 0 01-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          </button>
          <div className="mic-status-info">
            <div className="mic-status-title">
              {isRecording ? 'Listening... Speak Now' : 'Tap Microphone to Start Voice Intake'}
            </div>
            <div className="mic-status-sub">
              {isRecording
                ? 'Continuous Web Speech API recognition active.'
                : 'Or manually edit the patient transcript below anytime.'}
            </div>
          </div>
        </div>

        {/* Transcript Textarea */}
        <div className="form-group">
          <div className="transcript-label-row">
            <label className="form-label">Patient Spoken Account (Editable Transcript)</label>
            <span className="word-count">{transcript.trim().split(/\s+/).filter(Boolean).length} words</span>
          </div>
          <textarea
            className="form-textarea transcript-textarea"
            rows="7"
            placeholder="Tap mic to record, or type patient symptoms here..."
            value={transcript + (interimText ? ` [${interimText}]` : '')}
            onChange={(e) => setTranscript(e.target.value)}
          ></textarea>
        </div>

        {/* Submit Pipeline Button */}
        <div className="intake-actions">
          <button
            className="btn btn-primary btn-lg"
            onClick={handleProcess}
            disabled={processing || !transcript.trim()}
          >
            {processing ? (
              <>
                <div className="spinner-sm"></div> Running AI Clinical Extraction...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                Process with AI Pipeline & Extract Findings
              </>
            )}
          </button>
        </div>
      </div>

      {/* New Patient Modal */}
      {showNewPatientModal && (
        <div className="modal-backdrop">
          <div className="card modal-card">
            <h3>Register New Patient</h3>
            <form onSubmit={handleCreatePatient}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 52"
                  value={newPatientAge}
                  onChange={(e) => setNewPatientAge(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  className="form-select"
                  value={newPatientGender}
                  onChange={(e) => setNewPatientGender(e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Diabetic, Hypertensive, Allergy"
                  value={newPatientTags}
                  onChange={(e) => setNewPatientTags(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowNewPatientModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

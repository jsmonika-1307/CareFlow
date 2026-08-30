import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { ConfidenceBadge, CaseStatusBadge } from '../components/ui/Badge';

export const EvidenceReview = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [cases, setCases] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState(location.state?.caseId || null);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('findings'); // 'findings' | 'timeline'

  const [hoveredFactId, setHoveredFactId] = useState(null);
  const [editingFactId, setEditingFactId] = useState(null);

  // Edit form state
  const [editValue, setEditValue] = useState('');
  const [editDose, setEditDose] = useState('');
  const [editFreq, setEditFreq] = useState('');
  const [editDate, setEditDate] = useState('');

  const [finalizing, setFinalizing] = useState(false);
  const [verifiedStory, setVerifiedStory] = useState(null);

  useEffect(() => {
    fetchCaseList();
  }, []);

  useEffect(() => {
    if (selectedCaseId) {
      fetchCaseDetails(selectedCaseId);
    }
  }, [selectedCaseId]);

  const fetchCaseList = async () => {
    try {
      const res = await client.get('/api/cases');
      setCases(res.data);
      if (!selectedCaseId && res.data.length > 0) {
        setSelectedCaseId(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load cases:', err);
    }
  };

  const fetchCaseDetails = async (id) => {
    try {
      setLoading(true);
      const res = await client.get(`/api/cases/${id}`);
      setCaseData(res.data);
      if (res.data.story) {
        setVerifiedStory(res.data.story);
      } else {
        setVerifiedStory(null);
      }
    } catch (err) {
      console.error('Failed to load case details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFact = async (factId, payload) => {
    try {
      const res = await client.patch(`/api/cases/${selectedCaseId}/facts/${factId}`, payload);
      // Update local state
      setCaseData((prev) => ({
        ...prev,
        facts: prev.facts.map((f) => (f.id === factId ? res.data : f)),
      }));
      setEditingFactId(null);
    } catch (err) {
      console.error('Failed to update fact:', err);
    }
  };

  const startEditFact = (fact) => {
    setEditingFactId(fact.id);
    setEditValue(fact.value);
    setEditDose(fact.dose || '');
    setEditFreq(fact.frequency || '');
    setEditDate(fact.onset_date || '');
  };

  const saveEditFact = (factId) => {
    handleUpdateFact(factId, {
      value: editValue,
      dose: editDose || null,
      frequency: editFreq || null,
      onset_date: editDate || null,
    });
  };

  const handleFinalize = async () => {
    try {
      setFinalizing(true);
      const res = await client.post(`/api/finalize/${selectedCaseId}`);
      setVerifiedStory(res.data.story);
      setCaseData((prev) => ({ ...prev, status: 'verified', story: res.data.story }));
    } catch (err) {
      alert(err.response?.data?.detail || 'Finalization failed.');
    } finally {
      setFinalizing(false);
    }
  };

  // Build transcript HTML with interactive highlight marks
  const renderHighlightedTranscript = () => {
    if (!caseData?.transcript || !caseData?.facts) return '';

    let text = caseData.transcript;
    // Sort facts in reverse span_start order to preserve character offsets
    const sortedFacts = [...caseData.facts].sort((a, b) => b.span_start - a.span_start);

    sortedFacts.forEach((fact) => {
      const start = fact.span_start;
      const end = fact.span_end;

      if (start >= 0 && end <= text.length) {
        const isHovered = hoveredFactId === fact.id;
        const markClass = `evidence-mark ${isHovered ? 'highlighted' : ''}`;
        const prefix = text.slice(0, start);
        const matchText = text.slice(start, end);
        const suffix = text.slice(end);

        text = `${prefix}<mark class="${markClass}" data-fact-id="${fact.id}">${matchText}</mark>${suffix}`;
      }
    });

    return text;
  };

  const facts = caseData?.facts || [];
  const totalFacts = facts.length;
  const triagedCount = facts.filter((f) => f.status !== 'pending').length;
  const pendingCount = totalFacts - triagedCount;
  const isAllTriaged = pendingCount === 0 && totalFacts > 0;

  // Timeline computation (approved or pending symptoms with onset dates)
  const timelineFacts = facts
    .filter((f) => f.type === 'symptom' && !f.negated && f.onset_date)
    .sort((a, b) => new Date(a.onset_date) - new Date(b.onset_date));

  return (
    <div className="review-page">
      {/* Header Selector bar */}
      <div className="card case-selector-bar">
        <div className="selector-left">
          <label className="form-label">Select Patient Case to Review:</label>
          <select
            className="form-select"
            value={selectedCaseId || ''}
            onChange={(e) => setSelectedCaseId(parseInt(e.target.value))}
          >
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                Case #{c.id} — {c.patient_name || `Patient #${c.patient_id}`} ({c.status.toUpperCase()})
              </option>
            ))}
          </select>
        </div>

        {caseData && (
          <div className="selector-right">
            <CaseStatusBadge status={caseData.status} />
            <div className="progress-pill">
              <span className="progress-text">{triagedCount} of {totalFacts} findings triaged</span>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${totalFacts ? (triagedCount / totalFacts) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {loading || !caseData ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading Case Evidence & Spans...</p>
        </div>
      ) : (
        <div className="split-view-grid">
          {/* Left Panel: Raw Spoken Transcript with Spans */}
          <div className="card transcript-panel">
            <div className="card-header">
              <div>
                <h3>Spoken Patient Account</h3>
                <p className="card-subtitle">Every extracted clinical fact is linked directly to transcript evidence.</p>
              </div>
              <span className="badge badge-info">Hover fact card to highlight quote</span>
            </div>

            <div
              className="transcript-content-box"
              dangerouslySetInnerHTML={{ __html: renderHighlightedTranscript() }}
            ></div>
          </div>

          {/* Right Panel: Structured Facts & Finalization */}
          <div className="card facts-panel">
            <div className="panel-tabs-row">
              <button
                className={`tab-btn ${activeTab === 'findings' ? 'active' : ''}`}
                onClick={() => setActiveTab('findings')}
              >
                Extracted Findings ({facts.length})
              </button>
              <button
                className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`}
                onClick={() => setActiveTab('timeline')}
              >
                Timeline View ({timelineFacts.length})
              </button>
            </div>

            {activeTab === 'findings' ? (
              <div className="facts-scroll-list">
                {facts.length === 0 ? (
                  <p className="empty-msg">No clinical facts detected in this transcript.</p>
                ) : (
                  facts.map((fact) => {
                    const isHovered = hoveredFactId === fact.id;
                    const isEditing = editingFactId === fact.id;

                    return (
                      <div
                        key={fact.id}
                        className={`fact-card status-${fact.status} ${isHovered ? 'hovered' : ''}`}
                        onMouseEnter={() => setHoveredFactId(fact.id)}
                        onMouseLeave={() => setHoveredFactId(null)}
                      >
                        <div className="fact-header">
                          <span className={`fact-type-chip type-${fact.type}`}>
                            {fact.type.toUpperCase()}
                          </span>
                          <ConfidenceBadge confidence={fact.confidence} negated={fact.negated} />
                        </div>

                        {isEditing ? (
                          <div className="inline-edit-form">
                            <div className="form-group">
                              <label className="form-label">Value / Term</label>
                              <input
                                type="text"
                                className="form-input"
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                              />
                            </div>
                            {fact.type === 'medication' && (
                              <div className="edit-grid-2">
                                <div className="form-group">
                                  <label className="form-label">Dose</label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editDose}
                                    onChange={(e) => setEditDose(e.target.value)}
                                  />
                                </div>
                                <div className="form-group">
                                  <label className="form-label">Frequency</label>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editFreq}
                                    onChange={(e) => setEditFreq(e.target.value)}
                                  />
                                </div>
                              </div>
                            )}
                            <div className="form-group">
                              <label className="form-label">Onset Date</label>
                              <input
                                type="date"
                                className="form-input"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                              />
                            </div>
                            <div className="edit-actions">
                              <button className="btn btn-secondary btn-xs" onClick={() => setEditingFactId(null)}>
                                Cancel
                              </button>
                              <button className="btn btn-primary btn-xs" onClick={() => saveEditFact(fact.id)}>
                                Save & Auto-Approve
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="fact-value-row">
                              <div className="fact-value">{fact.value}</div>
                              {fact.dose && <span className="fact-meta-chip">{fact.dose}</span>}
                              {fact.frequency && <span className="fact-meta-chip">{fact.frequency}</span>}
                              {fact.onset_date && (
                                <span className="fact-meta-chip date-chip">Onset: {fact.onset_date}</span>
                              )}
                            </div>

                            <div className="fact-evidence-quote">
                              <span className="quote-label">Evidence Quote:</span> "{fact.evidence}"
                            </div>

                            <div className="fact-actions-row">
                              <div className="action-buttons">
                                <button
                                  className={`btn btn-xs ${fact.status === 'approved' ? 'btn-success' : 'btn-secondary'}`}
                                  onClick={() => handleUpdateFact(fact.id, { status: 'approved' })}
                                >
                                  ✓ Approve
                                </button>
                                <button
                                  className={`btn btn-xs ${fact.status === 'rejected' ? 'btn-danger' : 'btn-secondary'}`}
                                  onClick={() => handleUpdateFact(fact.id, { status: 'rejected' })}
                                >
                                  ✕ Reject
                                </button>
                                <button
                                  className="btn btn-secondary btn-xs"
                                  onClick={() => startEditFact(fact)}
                                >
                                  ✎ Edit
                                </button>
                              </div>

                              <span className={`status-pill-sm status-${fact.status}`}>
                                {fact.status.toUpperCase()}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              /* Timeline Tab */
              <div className="timeline-container">
                <p className="card-subtitle">Chronological sequence of reported symptoms with resolved onset dates:</p>
                <div className="timeline-list">
                  {timelineFacts.map((tf, i) => (
                    <div key={tf.id} className="timeline-item">
                      <div className="timeline-date-col">
                        <span className="timeline-date">{tf.onset_date}</span>
                        <span className="timeline-seq">Event #{i + 1}</span>
                      </div>
                      <div className="timeline-card">
                        <div className="timeline-val">{tf.value}</div>
                        <div className="timeline-ev">"{tf.evidence}"</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Finalize Section */}
            <div className="review-footer-bar">
              <button
                className="btn btn-primary btn-full"
                disabled={!isAllTriaged || caseData.status === 'verified' || finalizing}
                onClick={handleFinalize}
              >
                {finalizing ? (
                  'Composing Verified Patient Story...'
                ) : caseData.status === 'verified' ? (
                  '✓ Case Verified & Finalized'
                ) : isAllTriaged ? (
                  'Finalize & Generate Verified Patient Story'
                ) : (
                  `Finalize Disabled (${pendingCount} Pending Review)`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generated Verified Story Output Card */}
      {verifiedStory && (
        <div className="card verified-output-card">
          <div className="card-header">
            <div>
              <h2>Verified Patient Story Record</h2>
              <p className="card-subtitle">Composed strictly from clinician-approved facts with complete auditability.</p>
            </div>
            <div className="export-btns">
              <button className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard.writeText(verifiedStory)}>
                📋 Copy Text
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => alert('Exporting to Hospital HIS / EMR (FHIR Format)...')}>
                ⚡ Export to EMR
              </button>
            </div>
          </div>
          <div className="verified-story-box">
            <p>{verifiedStory}</p>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import client from '../../api/client';

export const AssistantPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', age: '', gender: 'Male', phone: '', blood_group: 'O+', current_complaints: '' });
  const [adding, setAdding] = useState(false);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await client.get('/api/assistant/patients');
      setPatients(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatient = async () => {
    if (!newPatient.name.trim()) return;
    setAdding(true);
    try {
      const res = await client.post('/api/assistant/patients', {
        name: newPatient.name,
        age: parseInt(newPatient.age) || 35,
        gender: newPatient.gender,
        phone: newPatient.phone,
        blood_group: newPatient.blood_group,
        current_complaints: newPatient.current_complaints || 'General OPD Consultation',
        allergies: [],
        medical_history: [],
      });
      setAddedId(res.data.patient_id);
      fetchPatients();
      setNewPatient({ name: '', age: '', gender: 'Male', phone: '', blood_group: 'O+', current_complaints: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const statusColor = (s) => {
    if (s === 'ready_for_doctor') return '#00e676';
    if (s === 'active') return '#00d4ff';
    if (s === 'assisted') return '#ff9800';
    if (s === 'waiting') return '#aaa';
    if (s === 'completed') return '#7c4dff';
    return '#aaa';
  };

  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.patient_id.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading patients...</p></div>;

  return (
    <div className="card-container">
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>🧑‍⚕️ Patient Registry</h2>
            <p className="text-muted">All registered patients with intake and queue status</p>
          </div>
          <button className="btn btn-primary" onClick={() => { setShowAddModal(true); setAddedId(null); }}>
            + Add New Patient
          </button>
        </div>

        <div style={{ marginTop: '16px', marginBottom: '16px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="🔍 Search by name or Patient ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gap: '12px' }}>
          {filtered.map((p) => (
            <div key={p.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="badge badge-cyan">{p.patient_id}</span>
                  <strong>{p.name}</strong>
                  <span className="text-muted">• {p.age} yrs • {p.gender}</span>
                </div>
                <div style={{ marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="badge badge-purple">🩸 {p.blood_group}</span>
                  <span>Token: <strong>{p.queue_token}</strong></span>
                  <span
                    className="badge"
                    style={{ background: `${statusColor(p.status)}22`, color: statusColor(p.status) }}
                  >
                    {p.status?.replace(/_/g, ' ')}
                  </span>
                  <span className="text-muted">Intake: {p.intake_progress}%</span>
                  <span>Doctor: <strong>{p.assigned_doctor}</strong></span>
                </div>
              </div>
              <div>
                <div style={{ background: 'rgba(0,212,255,0.08)', borderRadius: '8px', padding: '4px 16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.7rem', color: '#aaa' }}>INTAKE</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, color: p.intake_progress === 100 ? '#00e676' : 'var(--accent-cyan)' }}>
                    {p.intake_progress}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-content-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Register New Patient</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              {addedId && (
                <div className="card" style={{ marginBottom: '16px', background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.3)' }}>
                  <p>✅ Patient registered successfully!</p>
                  <p>New Patient ID: <strong style={{ color: '#00e676' }}>{addedId}</strong></p>
                  <p className="text-muted" style={{ fontSize: '0.82rem' }}>Queue token created automatically. Doctor assigned.</p>
                </div>
              )}
              <div style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" placeholder="Patient full name" value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label">Age</label>
                    <input className="form-control" type="number" placeholder="35" value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Gender</label>
                    <select className="form-control" value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label">Phone</label>
                    <input className="form-control" placeholder="+91 98765 43210" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">Blood Group</label>
                    <select className="form-control" value={newPatient.blood_group} onChange={e => setNewPatient({ ...newPatient, blood_group: e.target.value })}>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="form-label">Chief Complaint</label>
                  <input className="form-control" placeholder="Reason for visit" value={newPatient.current_complaints} onChange={e => setNewPatient({ ...newPatient, current_complaints: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddPatient} disabled={adding}>
                {adding ? 'Registering...' : '✓ Register Patient'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssistantPatients;

import React, { useState } from 'react';
import client from '../../api/client';

export const AddPatientModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    emergency_contact: '',
    address: '',
    blood_group: 'O+',
    current_complaints: 'Difficulty breathing and fever',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Patient Name is required.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await client.post('/api/assistant/patients', {
        ...formData,
        age: parseInt(formData.age) || 40,
      });
      onSuccess();
    } catch (err) {
      console.error(err);
      setError('Failed to register patient.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content-card modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>➕ Register New Patient (OPD Intake)</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body form-grid">
            {error && <div className="error-banner">{error}</div>}

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g. Arun Kumar"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  className="form-control"
                  placeholder="42"
                  value={formData.age}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <select name="gender" className="form-control" value={formData.gender} onChange={handleChange}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Emergency Contact</label>
                <input
                  type="text"
                  name="emergency_contact"
                  className="form-control"
                  placeholder="Relative (+91 98765 00000)"
                  value={formData.emergency_contact}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                name="address"
                className="form-control"
                placeholder="Chennai, Tamil Nadu"
                value={formData.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Initial Chief Complaint</label>
              <textarea
                name="current_complaints"
                className="form-control"
                rows="2"
                value={formData.current_complaints}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="consent-checkbox-row">
              <input type="checkbox" id="consent" defaultChecked required />
              <label htmlFor="consent">Patient consents to AI case-taking & clinical record processing.</label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating Record...' : 'Generate Patient ID & Add to Queue →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

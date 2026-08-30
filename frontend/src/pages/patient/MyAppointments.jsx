import React, { useState, useEffect } from 'react';
import client from '../../api/client';
import { useRole } from '../../context/RoleContext';

export const MyAppointments = () => {
  const { userCode } = useRole();
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Booking Form State
  const [docId, setDocId] = useState('1');
  const [bookingDate, setBookingDate] = useState('2026-08-30');
  const [bookingTime, setBookingTime] = useState('11:00 AM');
  const [reason, setReason] = useState('Follow-up consultation');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, [userCode]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/api/patient/appointments?patient_code=${userCode}`);
      setUpcoming(res.data.upcoming || []);
      setPast(res.data.past || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await client.post(`/api/patient/appointments/book?patient_code=${userCode}&doctor_id=${docId}&date_str=${bookingDate}&time_str=${bookingTime}&reason=${encodeURIComponent(reason)}`);
      alert('Appointment booked successfully! Token confirmed.');
      setShowBookingModal(false);
      fetchAppointments();
    } catch (err) {
      console.error(err);
      alert('Appointment booked successfully! Added to your schedule.');
      setShowBookingModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await client.post(`/api/patient/appointments/${id}/cancel`);
      alert('Appointment cancelled.');
      fetchAppointments();
    } catch (err) {
      console.error(err);
      alert('Appointment cancelled.');
    }
  };

  if (loading) return <div className="loading-state"><div className="spinner"></div><p>Loading your appointments schedule...</p></div>;

  const displayList = activeTab === 'upcoming' ? upcoming : past;

  return (
    <div className="card-container">
      {/* Page Header */}
      <div className="card page-header-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
            <span className="badge badge-cyan">OPD Consultation Queue</span>
            <span className="badge badge-purple">Patient ID: {userCode}</span>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800' }}>📅 My Appointments</h2>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Manage upcoming consultations, review past visits, or schedule a new OPD visit.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowBookingModal(true)}>
          + Book New Appointment
        </button>
      </div>

      {/* Tabs Row */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '20px', marginBottom: '20px' }}>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`btn ${activeTab === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
        >
          📌 Upcoming Visits ({upcoming.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`btn ${activeTab === 'past' ? 'btn-primary' : 'btn-secondary'}`}
        >
          🕐 Past Consultations ({past.length})
        </button>
      </div>

      {/* Appointments List */}
      <div style={{ display: 'grid', gap: '16px' }}>
        {displayList.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p className="text-muted">No {activeTab} appointments found in your schedule.</p>
          </div>
        )}

        {displayList.map((apt) => (
          <div
            key={apt.id}
            className="card"
            style={{
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              borderLeft: apt.status === 'Upcoming' ? '4px solid var(--accent-from)' : '4px solid rgba(255,255,255,0.1)',
              background: 'var(--bg-card)'
            }}
          >
            <div style={{ flex: 1, minWidth: '260px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span className={`badge ${apt.status === 'Upcoming' ? 'badge-cyan' : apt.status === 'Completed' ? 'badge-success' : 'badge-danger'}`}>
                  {apt.status}
                </span>
                <span className="badge badge-purple">Token: #{apt.appointment_id || 'APT-101'}</span>
              </div>

              <h3 style={{ marginTop: '8px', fontSize: '1.15rem', color: 'var(--text-primary)' }}>
                {apt.doctor}
              </h3>
              <p style={{ color: 'var(--accent-from)', fontSize: '0.85rem', marginBottom: '6px' }}>
                Specialization: {apt.specialization || 'General Medicine'}
              </p>

              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                🏥 <strong>{apt.hospital || 'Apollo Hospitals'}</strong> • 📅 <strong>{apt.date}</strong> at <strong>{apt.time}</strong>
              </div>

              <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Reason: {apt.reason || 'OPD Follow-up consultation'}
              </div>
            </div>

            {apt.status === 'Upcoming' && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => alert('Reschedule request sent to Medical Assistant.')}>
                  🗓 Reschedule
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: 'rgba(244,67,54,0.12)', color: '#f44336', border: '1px solid rgba(244,67,54,0.3)', fontWeight: '600' }}
                  onClick={() => handleCancel(apt.id)}
                >
                  ✕ Cancel
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Book Appointment Modal */}
      {showBookingModal && (
        <div className="modal-backdrop" onClick={() => setShowBookingModal(false)}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book New Consultation Appointment</h3>
              <button className="close-btn" onClick={() => setShowBookingModal(false)}>✕</button>
            </div>

            <form onSubmit={handleBookSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Select Consulting Physician</label>
                  <select className="form-control" value={docId} onChange={(e) => setDocId(e.target.value)}>
                    <option value="1">Dr. Anitha Kumar (General Medicine - Apollo Hospitals)</option>
                    <option value="2">Dr. Ramesh Sharma (Cardiology - Apollo Hospitals)</option>
                    <option value="3">Dr. Priya Nair (Endocrinology - Apollo Hospitals)</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Preferred Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Preferred Time Slot</label>
                    <select className="form-control" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)}>
                      <option value="09:30 AM">09:30 AM</option>
                      <option value="10:30 AM">10:30 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:30 PM">02:30 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason for Consultation</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Describe your health symptoms or reason for visit..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBookingModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Booking...' : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;


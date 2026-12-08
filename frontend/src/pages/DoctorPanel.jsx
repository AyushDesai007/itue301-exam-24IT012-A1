import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, authHeaders } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLOR_MAP, formatDateDDMMYYYY } from '../utils/appointmentFormat';

const NEXT_STATUS_LABEL = {
  booked: 'Mark Checked-In',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
};

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadDoctorData() {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (apptRes.status === 403) {
          navigate('/my-appointments');
          return;
        }

        if (!apptRes.ok || !docRes.ok) {
          throw new Error('Failed to load doctor dashboard data.');
        }

        const [apptData, docData] = await Promise.all([apptRes.json(), docRes.json()]);
        if (!ignore) {
          setAppointments(apptData.appointments || []);
          setDoctors(docData.doctors || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load doctor panel data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDoctorData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (appointmentId) => {
    setActionMsg('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: authHeaders(token),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update status.');
        return;
      }

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActionMsg(
        `Updated ${updated.appointmentNo} status to "${updated.status}".`
      );
    } catch {
      setError('Network error while updating appointment status.');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setActionMsg('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: authHeaders(token),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update availability.');
        return;
      }

      const updated = data.doctor;
      setDoctors((prev) =>
        prev.map((doc) => (doc._id === updated._id ? updated : doc))
      );
      setActionMsg(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch {
      setError('Network error while toggling availability.');
    }
  };

  return (
    <section>
      <h1>Doctor Panel</h1>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {actionMsg && (
        <div className="alert alert-success" role="status">
          {actionMsg}
        </div>
      )}

      {loading ? (
        <div className="card" role="status">
          Loading clinic appointments and doctors…
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div className="card">
            <h2>Doctor Availability</h2>
            <div className="appointments-grid">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    padding: '0.75rem 1rem',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    background: 'var(--surface-muted)',
                  }}
                >
                  <div>
                    <strong>{doc.name}</strong> ({doc.specialization}) — ₹
                    {doc.consultationFee}
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Status: {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${doc.isAvailable ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>Patient Appointments ({appointments.length})</h2>
            {appointments.length === 0 ? (
              <p>No appointments found.</p>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const pillStyle =
                    STATUS_COLOR_MAP[appt.status] || STATUS_COLOR_MAP.booked;
                  const nextLabel = NEXT_STATUS_LABEL[appt.status];

                  return (
                    <article key={appt._id} className="appointment-card">
                      <div className="appointment-card-header">
                        <span className="appointment-no">{appt.appointmentNo}</span>
                        <div className="badges-row">
                          {appt.visitType === 'video' && (
                            <span className="video-tag">VIDEO</span>
                          )}
                          <span className="status-pill" style={pillStyle}>
                            {appt.status}
                          </span>
                        </div>
                      </div>

                      <div className="appointment-details">
                        <div className="detail-item">
                          <span className="detail-label">Patient</span>
                          <span className="detail-value">
                            {appt.patientId?.name || 'Patient'}{' '}
                            {appt.patientId?.phone ? `(${appt.patientId.phone})` : ''}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Doctor</span>
                          <span className="detail-value">
                            {appt.doctorId?.name || 'Doctor'}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Date</span>
                          <span className="detail-value">
                            {formatDateDDMMYYYY(appt.date)}
                          </span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Time Slot</span>
                          <span className="detail-value">{appt.timeSlot}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Visit Type</span>
                          <span className="detail-value">{appt.visitType}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">Fee</span>
                          <span className="detail-value">₹{appt.fee}</span>
                        </div>
                      </div>

                      {nextLabel && (
                        <div className="appointment-actions">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleAdvanceStatus(appt._id)}
                          >
                            {nextLabel}
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const INITIAL_PREVIEW_APPOINTMENTS = [
  {
    _id: '1',
    appointmentNo: 'MS170000101',
    doctorName: 'Dr. A. Mehta',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: '2',
    appointmentNo: 'MS170000102',
    doctorName: 'Dr. R. Shah',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 400,
  },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_PREVIEW_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((appt) =>
        appt.appointmentNo === appointmentNo ? { ...appt, status: 'cancelled' } : appt
      )
    );
  };

  return (
    <section>
      <h1>My Appointments</h1>
      <div className="appointments-grid">
        {appointments.map((appt) => (
          <AppointmentCard
            key={appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorName}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}

export default function DoctorPanel() {
  return (
    <section className="card">
      <h1>Doctor Panel</h1>
      <p style={{ color: 'var(--text-muted)' }}>
        Doctor workflow tools: status progression (booked → checked-in → in-consultation →
        completed) and availability management will connect here.
      </p>
      <div
        style={{
          marginTop: '1rem',
          padding: '1rem',
          borderRadius: '8px',
          border: '1px dashed var(--border)',
          background: 'var(--surface-muted)',
        }}
      >
        Placeholder for patient appointment status updates (`PATCH /api/v1/appointments/:id/status`)
        and doctor availability toggle (`PATCH /api/v1/doctors/:id`).
      </div>
    </section>
  );
}

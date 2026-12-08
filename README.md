# MediSlot Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**Student:** Ayush Desai (`24IT012` · Batch `A1`)  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

## Project Structure

```text
itue301-exam-24IT012-A1/
├── .env.example
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/db.js
│   ├── constants/appointmentConstants.js
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── .env.example
    └── src/
        ├── api/client.js
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── App.jsx
```

## MongoDB Setup Steps

1. Create a MongoDB Atlas cluster (or local MongoDB instance) and obtain the connection string (`MONGO_URI`).
2. Ensure your database user has read/write permissions on the `medislot` database and your IP address is allowed in Atlas **Network Access**.
3. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   ```
4. Seed the initial 3 doctors (one with `isAvailable: false`) and demo accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   - Demo patient: `patient@medislot.com` / `patient123` (`role: patient`)
   - Demo doctor: `doctor@medislot.com` / `doctor123` (`role: doctor`)

## Run Instructions

### Backend (`http://localhost:5000`)
```bash
cd backend
npm install
npm start        # runs: node server.js
```

### Frontend (`http://localhost:5173`)
Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api/v1`), then run:
```bash
cd frontend
npm install
npm run dev      # development server
npm run build    # production build with lazy chunks
```

## Richardson Maturity Model Level (Task 3)

This API reaches **Richardson Maturity Model Level 2 (HTTP Verbs & Status Codes)**.  
It exposes distinct resource-oriented URIs (`/api/v1/auth/...`, `/api/v1/doctors`, `/api/v1/appointments`) combined with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls (`_links`) required for Level 3.

## Bundle Size Comparison (Task 2 — Lazy Loading `DoctorPanel`)

| Build Variant | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) | Gzip (Main JS) |
| --- | --- | --- | --- |
| Before `React.lazy` (eager import) | 273.45 kB | — | 86.07 kB |
| After `React.lazy` + `Suspense` | 274.74 kB | 0.70 kB | 86.57 kB |

> Splitting `DoctorPanel` with `React.lazy` + `Suspense` isolates `DoctorPanel-*.js` (`0.70 kB`) into its own async chunk so patients never download doctor tools unless `/doctor` is opened (Vite's dynamic import runtime helper adds ~1.29 kB to the entry chunk for async chunk loading).

## Cache Response-Time Comparison (Task 5b — `GET /api/v1/doctors`)

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | 54.61 | 4.31 |
| Run 2 | 27.40 | 3.11 |
| Run 3 | 27.05 | 3.02 |
| **Average** | **36.35 ms** | **3.48 ms** |

Cache hits are roughly **10.4x faster** on average (`3.48 ms` vs `36.35 ms`) because `node-cache` serves the pre-serialized doctor list directly from process RAM instead of paying the network round-trip and query execution cost to MongoDB Atlas.

## Scaling Analysis (Task 5d)

In a 3-instance setup behind a load balancer, in-memory `node-cache` breaks cache consistency because each instance holds its own isolated cache and a `PATCH /doctors/:id` invalidation only clears one instance's memory; replace it with a centralized **Redis** cache so all instances read and invalidate shared state. Similarly, an in-process `EventEmitter` fires only inside the instance that handled `POST /appointments` and loses pending reminders on crash, so replace it with a durable external **message queue/broker** (such as **BullMQ/Redis** or **RabbitMQ**) consumed by background workers. Finally, the application-level `findOne` + `create` clash check suffers a race condition across concurrent requests on different instances, so enforce atomicity in the database via a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) or a distributed lock. Together, externalizing cache, events, and concurrency locks fulfills **stateless service design**, allowing any backend instance to handle any request identically and scale horizontally.

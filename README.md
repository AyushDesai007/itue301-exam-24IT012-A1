# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Set B

## Bundle Size Comparison (Task 2 — Lazy Loading `DoctorPanel`)

| Build Variant | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) | Gzip (Main JS) |
| --- | --- | --- | --- |
| Before `React.lazy` (eager import) | 273.45 kB | — | 86.07 kB |
| After `React.lazy` + `Suspense` | 274.74 kB | 0.70 kB | 86.57 kB |

> Splitting `DoctorPanel` with `React.lazy` + `Suspense` isolates `DoctorPanel-*.js` (`0.70 kB`) into its own async chunk so patients never download doctor tools unless `/doctor` is opened (Vite's dynamic import runtime helper adds ~1.29 kB to the entry chunk for async chunk loading).

## Richardson Maturity Model Level (Task 3)

This API reaches **Richardson Maturity Model Level 2 (HTTP Verbs & Status Codes)**.  
It exposes distinct resource-oriented URIs (`/api/v1/auth/...`, `/api/v1/doctors`, `/api/v1/appointments`) combined with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia controls (`_links`) required for Level 3.


# Office Inventory / Order Management System

An internal tool for office supply requests. A **Creator** raises a request
(with multiple line items and a needed-by date), saves it as a draft, and
submits it once ready. A **Purchaser** processes submitted requests offline
and records the outcome here — marking a request **Complete** (with a
transaction reference) or **Reject** (with a note).

See [`PLAN.md`](./PLAN.md) for the full design/architecture notes and
[`DEMO_USERS.md`](./DEMO_USERS.md) for the seeded demo accounts and role
descriptions.

## Tech stack

| Layer | Stack |
|---|---|
| Backend | Spring Boot 4.1, Java 17, Spring Security (JWT), Spring Data JPA |
| Database | H2, file-based (`backend/data/oms.mv.db`) — no separate DB server needed |
| Frontend | React 19 + TypeScript, Vite, MUI, TanStack React Query, React Router, Axios |

Backend runs on **port 9090**, frontend on **port 3000** (neither uses the
common 8080/5173 defaults).

## Prerequisites

- Java 17+ (JDK)
- Node.js 20.x and npm (Vite is pinned to v6 in this project for
  compatibility with Node < 20.19 — see note below)
- No local Postgres/MySQL needed; H2 runs embedded

## 1. Clone and set up the backend

```bash
cd backend
./mvnw spring-boot:run
```

This will:
- Compile and start the Spring Boot app on `http://localhost:9090`
- Create/open the H2 database file at `backend/data/oms.mv.db`
- On first run only, seed two demo users and a 10-item catalog (see
  [`DEMO_USERS.md`](./DEMO_USERS.md))

Leave this running in its own terminal.

### Backend config

`backend/src/main/resources/application.yml` controls the port, DB path, JWT
secret/expiry, and the allowed CORS origin (`http://localhost:3000` by
default). Change these if you need different values.

### Run backend tests

```bash
cd backend
./mvnw test
```

## 2. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

This starts the Vite dev server on `http://localhost:3000`.

`frontend/.env.development` points the app at the backend:

```
VITE_API_BASE_URL=http://localhost:9090/api
```

Update this if your backend runs somewhere else.

> **Node version note:** this project pins `vite` to `^6.3.0` (rather than
> the current default v8) because Vite 8's bundler requires Node ≥20.19/22.12.
> If you're on Node 20.19+ or 22.12+, you can upgrade Vite freely.

## 3. Log in

Open `http://localhost:3000` and sign in with one of the seeded accounts:

| Username | Password | Role |
|---|---|---|
| `creator1` | `Creator@123` | CREATOR |
| `purchaser1` | `Purchaser@123` | PURCHASER |

Full role descriptions are in [`DEMO_USERS.md`](./DEMO_USERS.md).

## Project structure

```
Order_Management_System/
├── backend/     # Spring Boot API (port 9090)
├── frontend/    # React + Vite SPA (port 3000)
├── PLAN.md          # Architecture / design notes
├── DEMO_USERS.md    # Seeded accounts and role descriptions
└── README.md        # This file
```

## Troubleshooting

- **"Port 9090 already in use"** — another instance of the backend is
  already running (e.g. started from an IDE). Stop it, or change
  `server.port` in `application.yml`.
- **Frontend can't reach the API / CORS errors** — make sure the backend is
  running first and that `cors.allowed-origin` in `application.yml` matches
  the URL you're loading the frontend from.
- **Fresh database** — stop the backend and delete `backend/data/` to reset
  to a clean, re-seeded database on next startup.

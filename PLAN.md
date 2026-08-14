# Office Inventory / Order Management System

## Context

You want to build a full-stack demo/internal-tool app: office staff ("Creators") raise requests for office supplies, and a "Purchaser" processes them offline and marks them complete/rejected in the system. This is a **greenfield project** — the target folder `/Users/sandeep/Desktop/Order Management System/` already exists but is empty. Stack is fixed: Spring Boot backend, React + MUI frontend, H2 file-based DB (confirmed), ports other than 8080/5173.

Confirmed with you:
- Exactly 2 roles: **CREATOR** and **PURCHASER** (the "Admin"/"Manager" wording in your notes maps onto these two).
- DB: **H2, file-based** (embedded, zero setup, persists to a local file).
- Order "expiry" = a **needed-by date**, informational/sortable only — no auto-expire background job.
- Project lives at `/Users/sandeep/Desktop/Order Management System/`.

Environment verified: Java 23 (will target Java 17 bytecode for the build), Maven 3.9.16, Node 20.18, npm 10.8.2 — all present, nothing to install first.

## Tech choices (decisive, no open options)

| Concern | Choice |
|---|---|
| Backend | Spring Boot 3.5.x, Java 17 target, Maven (`mvnw`) |
| Frontend scaffold | Vite + React + TypeScript (CRA is deprecated) |
| UI | MUI v6 |
| Table | Plain MUI `Table`/`TableContainer` (DataGrid is overkill at this scale) |
| Data fetching | TanStack React Query v5 + Axios |
| Routing | React Router v6 |
| Auth | Spring Security 6, stateless JWT (`jjwt`), BCrypt password hashing |
| DB | H2 file mode (`jdbc:h2:file:./data/oms`), Spring Data JPA |
| Backend port | **9090** |
| Frontend port | **3000** |

## Project structure

```
Order Management System/
├── README.md                     # run instructions, ports, seeded logins
├── backend/
│   ├── mvnw, pom.xml
│   ├── data/                     # H2 file DB (gitignored)
│   └── src/main/java/com/oms/
│       ├── OmsApplication.java
│       ├── config/                (SecurityConfig, CorsConfig, DataSeeder)
│       ├── security/              (JwtService, JwtAuthFilter, UserDetailsServiceImpl)
│       ├── controller/            (AuthController, OrderController, ItemController, UserController)
│       ├── service/               (AuthService, OrderService, ItemService, UserService)
│       ├── repository/            (UserRepository, OrderRepository, OrderItemRepository, ItemRepository)
│       ├── entity/                (User, Order, OrderItem, Item, Role, OrderStatus)
│       ├── dto/                   (auth/, order/, user/)
│       ├── exception/             (GlobalExceptionHandler, ItemAlreadyReservedException, etc.)
│       └── mapper/                (OrderMapper)
└── frontend/
    ├── package.json, vite.config.ts, .env.development
    └── src/
        ├── api/                   (client.ts, authApi.ts, orderApi.ts, userApi.ts)
        ├── context/AuthContext.tsx
        ├── routes/                (ProtectedRoute.tsx, RoleRoute.tsx)
        ├── pages/                 (LoginPage, OrdersListPage, OrderDetailPage, OrderFormPage, ChangePasswordPage, ProfilePage)
        └── components/
            ├── layout/AppShell.tsx
            └── orders/            (OrderTable, OrderStatusChip, OrderItemsEditor, CompleteOrderDialog, RejectOrderDialog)
```

Backend uses conventional layer-by-package structure (controller/service/repository/entity) — clearest at this size (4 entities, ~15 endpoints).

## Data model

**Enums**: `Role { CREATOR, PURCHASER }`, `OrderStatus { DRAFT, SUBMITTED, COMPLETED, REJECTED }`

- **User**: id, username (unique), passwordHash, fullName, role, createdAt
- **Item** (fixed seeded catalog — not user-creatable in v1, keeps item identity well-defined for the duplicate-item rule): id, name (unique), unit, active
- **Order**: id, creator (FK User), status, neededByDate, createdAt, submittedAt, resolvedAt, resolvedBy (FK User), transactionReference, resolutionNote, `@Version` (optimistic lock)
- **OrderItem**: id, order (FK, cascade delete), item (FK), quantity (`@Min(1)`); unique `(order_id, item_id)` within one order

### The "no duplicate item across submitted orders" rule

Enforced in the **service layer**, inside `OrderService.submit()`:
1. Run inside `@Transactional`.
2. Query for any *other* order in `SUBMITTED` status that shares an item with the order being submitted:
   ```sql
   SELECT DISTINCT oi.item_id FROM order_item oi JOIN orders o ON o.id = oi.order_id
   WHERE o.status = 'SUBMITTED' AND oi.item_id IN (:itemIds) AND o.id <> :thisOrderId
   ```
3. If non-empty, throw `ItemAlreadyReservedException` → mapped to HTTP 409 with the conflicting item names in the response body.
4. Take a pessimistic write lock on the candidate `Item` rows before checking (`SELECT ... FOR UPDATE` via `@Lock(PESSIMISTIC_WRITE)`), so two simultaneous submit requests can't both pass the check for the same item.

This is a single-instance internal app with low concurrency — a transactional service-layer check with row locking is sufficient. (Skipping a denormalized DB-level unique index for this; it would add real complexity — a maintained shadow column kept in lockstep with status transitions — for a race window that a `SERIALIZABLE`/pessimistic-locked transaction already closes.)

Item becomes available again for other orders once its order moves to `COMPLETED` or `REJECTED`.

## API design

Base path `/api`. Errors return `{error, message}`. Status codes: 400/401/403/404/409.

- **Auth**: `POST /api/auth/login` (public) → `{token, username, fullName, role, expiresAt}`; `POST /api/auth/change-password` (auth'd)
- **Users**: `GET /api/users/me`
- **Items**: `GET /api/items` — catalog list
- **Orders**:
  - `GET /api/orders?status=` — CREATOR sees own orders (all statuses); PURCHASER sees the SUBMITTED queue + their own resolved history. Filtering enforced server-side, not just client-side.
  - `GET /api/orders/{id}` — own (creator) or any (purchaser); 403 otherwise
  - `POST /api/orders` — CREATOR, creates DRAFT
  - `PUT /api/orders/{id}` — CREATOR, own, DRAFT only (409 otherwise)
  - `DELETE /api/orders/{id}` — CREATOR, own, DRAFT only
  - `POST /api/orders/{id}/submit` — CREATOR, own, DRAFT only; 409 on item conflict
  - `POST /api/orders/{id}/complete` — PURCHASER; body `{transactionReference, note?}`; 409 if not SUBMITTED
  - `POST /api/orders/{id}/reject` — PURCHASER; body `{note}` required; 409 if not SUBMITTED

Role enforcement via `@PreAuthorize` **plus** explicit ownership checks in the service layer (role checks alone can't express "only your own draft").

## Security design

- BCrypt password hashing.
- JWT (`io.jsonwebtoken:jjwt`, HS256), 8-hour expiry, no refresh-token flow (reasonable simplification for an internal tool).
- `SecurityConfig`: CSRF disabled (stateless API), stateless sessions, `/api/auth/login` + CORS preflight permitted, everything else authenticated. `JwtAuthFilter` runs before `UsernamePasswordAuthenticationFilter`. `@EnableMethodSecurity` for `@PreAuthorize`.
- CORS: origin `http://localhost:3000`, methods `GET,POST,PUT,DELETE,OPTIONS`, headers `Authorization,Content-Type`.

## Frontend design

Routes: `/login`, `/` (redirect), `/orders`, `/orders/new`, `/orders/:id`, `/orders/:id/edit`, `/change-password`, `/profile` — gated by `ProtectedRoute`/`RoleRoute`.

- React Query for all server state (list/detail queries + mutations, invalidate `['orders']` on write).
- `AuthContext` holds `{token, username, role, fullName}`, persisted to `localStorage`; Axios interceptor attaches `Authorization` header and redirects to `/login` on 401.
- MUI: `AppBar` nav; `Table`/`TableSortLabel` for the order list; `Chip` (color-coded) for status; `Dialog` for Complete/Reject actions; `TextField`/`Select`/`DatePicker` (`@mui/x-date-pickers`) for the order form; `Snackbar`/`Alert` to surface backend errors (e.g. show the 409 conflict message verbatim); `Skeleton` for loading states.

## Seed / demo data

`DataSeeder` (`CommandLineRunner`, guarded by `userRepository.count()==0`):
- `creator1` / `Creator@123` (CREATOR)
- `purchaser1` / `Purchaser@123` (PURCHASER)
- 10-item catalog: A4 Paper Ream, Stapler, Ballpoint Pens (Box of 12), Whiteboard Markers, Sticky Notes, Printer Toner Cartridge, Envelopes (Box of 50), Desk Organizer, USB Flash Drive (32GB), Hand Sanitizer (500ml)

## Build / run

- Backend: `cd backend && ./mvnw spring-boot:run` → `http://localhost:9090`, H2 file at `backend/data/oms.mv.db`
- Frontend: `cd frontend && npm install && npm run dev` → `http://localhost:3000`, `.env.development` sets `VITE_API_BASE_URL=http://localhost:9090/api`
- Top-level `README.md` documents both commands, ports, and seeded credentials; backend should start first.

## Phased implementation order (each phase has a verifiable checkpoint)

1. **Backend skeleton, data model, auth** — entities/enums/repos, `SecurityConfig`, JWT, `DataSeeder`. ✅ Checkpoint: `curl` login returns a JWT; `/api/users/me` works with token, 401 without.
2. **Order CRUD + submit constraint logic** — full duplicate-item check with locking, unit tests. ✅ Checkpoint: create 2 drafts sharing an item → submit first (ok) → submit second (409) → complete first → submit second again (now ok).
3. **Purchaser actions** — complete/reject endpoints, role+state gated. ✅ Checkpoint: purchaser completes/rejects via curl; creator gets 403; acting twice gets 409.
4. **Frontend skeleton + auth flow** — Vite/React/TS/MUI/React Query setup, login page, protected routes. ✅ Checkpoint: log in against the live backend, token persists across refresh.
5. **Order list/detail/create UI (creator)** — full draft lifecycle in UI, 409 conflict surfaced via Snackbar. ✅ Checkpoint: create/edit/submit a draft in the browser; an overlapping submit shows the exact backend error.
6. **Purchaser UI + polish** — purchaser queue/history view, Complete/Reject dialogs, change-password + profile pages, loading/empty states. ✅ Checkpoint: full end-to-end walkthrough — creator submits, purchaser completes — in the browser.
7. **Optional, deferred** — "send back for amendment" flow (`POST /orders/{id}/send-back`): releases the item reservation like REJECTED does, but lets the creator edit and resubmit instead of ending the lifecycle. Only build after phases 1–6 are verified and working, since you flagged this as optional.

## Verification approach

- Backend: unit tests on `OrderService` (submit conflict logic, role/ownership checks) + a couple of `@SpringBootTest` controller integration tests hitting the real H2 file DB.
- End-to-end manual verification at each checkpoint above using `curl` (phases 1–3) and the actual browser UI (phases 4–6), using the seeded `creator1`/`purchaser1` accounts.
- Final full walkthrough: creator logs in → builds a draft with 2 items → submits → purchaser logs in → sees it in queue → completes with a transaction reference → creator sees it as COMPLETED.

## Notes / things flagged, not blocking

- Item catalog is fixed/seeded, not admin-editable in v1 (no admin UI requested).
- No refresh-token flow — 8h JWT expiry is fine for an internal tool; re-login after that.
- "Send back for amendment" (phase 7) is the only piece you marked optional in the spec that isn't in the core build.

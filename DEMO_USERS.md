# Demo Users

The backend seeds these accounts automatically on first startup (see
`backend/src/main/java/com/oms/config/DataSeeder.java`). Use them to log in
at `http://localhost:3000/login`.

| Username     | Password        | Full Name      | Role         | Can do |
|--------------|-----------------|----------------|--------------|--------|
| `creator1`   | `Creator@123`   | Alex Creator   | `CREATOR`    | Create/edit/delete draft requests, submit requests for purchasing |
| `purchaser1` | `Purchaser@123` | Sam Purchaser  | `PURCHASER`  | View submitted requests, mark them complete (with a transaction reference) or reject them |

## Roles

- **CREATOR** — raises office supply requests. Can save a request as a draft
  and keep editing it, then submit it once ready. Once submitted, a request
  can no longer be edited by the creator. A creator only sees their own
  requests (all statuses).
- **PURCHASER** — processes submitted requests offline (outside the system)
  and records the outcome here: mark **Complete** with a transaction
  reference and an optional note, or **Reject** with a required note. A
  purchaser sees the queue of submitted requests plus the history of ones
  they've resolved.

## Notes

- These are demo/seed credentials for local development only — not meant for
  production use.
- The seeding is idempotent: it only runs when the `app_user` table is empty,
  so it won't duplicate or reset these accounts on subsequent restarts.
- Passwords can be changed by either user from the "Change Password" page
  once logged in.

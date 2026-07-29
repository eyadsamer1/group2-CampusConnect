# CampusConnect — Backend (Milestone 3)

The real Express API for CampusConnect, backed by PostgreSQL. Implements everything the
Milestone 2 frontend previously mocked: registration, login, communities, posts, comments,
interaction logging, and personalized recommendations.

## Requirements

- Node.js 18+ and npm
- A local PostgreSQL server (any recent version)

## Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set `DATABASE_URL` (or the discrete `PGHOST`/`PGPORT`/`PGDATABASE`/`PGUSER`/
`PGPASSWORD` vars) to point at a Postgres server you can reach, and set `JWT_SECRET` to any long
random string.

Create an empty database (name it to match your `.env`, e.g. `campusconnect`):

```bash
createdb campusconnect
# or, from psql:  CREATE DATABASE campusconnect;
```

Load the schema and seed data:

```bash
npm install
npm run db:setup
```

`npm run db:setup` runs `campusconnect_schema.sql` against whatever database `.env` points at —
it drops and recreates all six tables every time, so it's safe to re-run on a fresh database at
any point. If you'd rather do it by hand: `psql -d campusconnect -f campusconnect_schema.sql`, or
paste the file into pgAdmin's Query Tool, same as Milestone 1.

Start the API:

```bash
npm run dev      # nodemon, restarts on file changes
# or
npm start        # plain node
```

The API listens on `http://localhost:4000` by default (`PORT` in `.env`). `GET /health` returns
a 200 with a simple JSON message if the server is up.

## Seeded accounts

`campusconnect_schema.sql` seeds the same users as Milestones 1 and 2. All student accounts use
the password `password123`; the admin account (`admin_mona`) uses `adminpass`. These are real
bcrypt hashes baked into the SQL file, so logging in with them works immediately after running
`npm run db:setup` — no manual re-registration needed.

## Environment variables

See `.env.example` for the full list with comments. Summary:

| Variable | Purpose |
|---|---|
| `PORT` | Port the API listens on (default 4000) |
| `CORS_ORIGIN` | Comma-separated list of origins allowed to call this API (your frontend's dev URL) |
| `DATABASE_URL` | Full Postgres connection string (takes priority if set) |
| `PGHOST` / `PGPORT` / `PGDATABASE` / `PGUSER` / `PGPASSWORD` | Discrete connection vars, used if `DATABASE_URL` is unset |
| `JWT_SECRET` | Secret used to sign/verify login tokens — must not be left as the example value |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost factor (default 10) |

## API routes

All routes are prefixed with `/api`. Routes marked **auth** require `Authorization: Bearer <token>`
and return `401` if it's missing or invalid.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create an account. Returns the created user (no password). |
| POST | `/auth/login` | — | Authenticate with `{ identifier, password }` (`identifier` = username or email). Returns `{ user, token }`. |
| GET | `/communities` | optional | List all communities with `memberCount` and `isMember` (isMember is `false` if not logged in). |
| GET | `/communities/:id` | optional | A single community's detail. |
| POST | `/communities/:id/join` | **auth** | Join a community. Records a `joined` interaction. Returns `200` with `{ alreadyMember: true }` if already a member (idempotent, no duplicate row/error). |
| DELETE | `/communities/:id/join` | **auth** | Leave a community. |
| GET | `/communities/:id/posts` | — | List a community's posts, newest first. |
| POST | `/communities/:id/posts` | **auth** | Create a post. `400` if the caller hasn't joined the community, or if title/body are missing/invalid. |
| GET | `/posts/:id` | optional | A single post with its comments (oldest first). Records a `viewed` interaction if the caller is logged in. |
| POST | `/posts/:id/comments` | **auth** | Add a comment. Records a `commented` interaction. |
| DELETE | `/posts/:id` | **auth** | Delete a post. `403` if the caller isn't the author or an admin. |
| DELETE | `/comments/:id` | **auth** | Delete a comment. `403` if the caller isn't the author or an admin. |
| GET | `/users/me` | **auth** | The logged-in user's profile: their posts, comments, and joined communities. |
| GET | `/recommendations?limit=5` | **auth** | Personalized community + post suggestions, computed from the `interactions` and `memberships` tables (see "How recommendations work" below). |

Every response is JSON shaped as `{ status: "success", data: {...} }` on success, or
`{ status: "error", message: "...", errors?: {...} }` on failure. `errors` is only present for
`400` validation failures and maps field names to messages, matching what the frontend's inline
form errors expect.

## How recommendations work

`GET /api/recommendations` is intentionally not a hard-coded or random list (Milestone 3 FR-6):

- **Communities**: it looks at who else has joined the same communities as the caller ("similar
  users"), then ranks the communities *those* users have joined that the caller hasn't. If there
  isn't enough overlap yet (e.g. a brand-new account), it falls back to the platform's
  most-joined communities so there's always something to show.
- **Posts**: candidates are posts in communities the caller has joined that they haven't already
  viewed or commented on (checked against their own rows in `interactions`), ranked by comment
  count and recency. Falls back to platform-wide unseen posts if the caller hasn't joined
  anything yet.

Because this reads real `memberships`/`interactions`/`comments` rows, the output changes as
those tables change — join a new community or comment on a post, then hit the endpoint again to
see it shift.

## Design notes / deviations worth flagging

- **bcryptjs instead of native `bcrypt`.** Same hashing algorithm and API, but pure JavaScript —
  no native compilation step, so it installs reliably across platforms without build tools.
  Satisfies FR-1 ("e.g., bcrypt") using the same salted-hash approach.
- **Validation is hand-rolled**, not a library like `express-validator` or `zod` — kept
  dependency-light given the scope, but every route validates its own inputs server-side
  independent of the frontend (`src/utils/validators.js`), per FR-3.
- **Ownership + membership checks** happen in the controllers (`req.user.id` from the verified
  JWT vs. the row's `user_id`), not via database row-level security. Simpler to reason about at
  this scale and still fully enforced server-side (FR-4).

## Verifying this yourself

1. `npm run db:setup` against a fresh database, then `npm run dev`.
2. From the frontend (`../frontend`, pointed at this API via `VITE_API_BASE_URL`), register a new
   user, join a community, create a post, comment on it, and open Recommendations.
3. To see the 401 behavior the grading walkthrough asks for: open your browser's dev tools →
   Network tab, make a request while logged in (e.g. load `/profile`), then log out and reload —
   you'll see the request either redirect to `/login` (frontend-side) or, if you call the API
   directly with something like `curl http://localhost:4000/api/users/me` with no
   `Authorization` header, you'll get a `401` with `{"status":"error","message":"Missing or
   invalid authentication token."}`.

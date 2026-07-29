# CampusConnect — Frontend (Milestone 2, updated for Milestone 3)

React frontend for CampusConnect. As of Milestone 3, this app expects a real backend to be
running and no longer reads from mock data — every `src/services/*.js` call goes over HTTP to
the Express API in `../backend`.

## Requirements

- Node.js 18+ and npm
- The `backend/` API running locally (see `../backend/README.md`) and reachable at the URL
  below.

## Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The app runs at **http://localhost:5173** by default (Vite's dev server). `npm start` is an
alias for the same command if your grading script expects `npm start`.

**Start the backend first.** This app is configured to call the API at the URL in `.env`
(`VITE_API_BASE_URL`, default `http://localhost:4000/api`). If the backend isn't running, every
screen that needs data will show a "Could not reach the CampusConnect API" error instead of
content — that's expected, not a frontend bug. See `../backend/README.md` to get the API and a
freshly seeded database running first.

## Logging in

Register a new account from `/register`, or log in with any of the accounts seeded by
`../backend/campusconnect_schema.sql` (all seeded student accounts use the password
`password123`; the seeded admin account `admin_mona` uses `adminpass`):

| Username     | Role    |
|--------------|---------|
| `salahh`     | Student |
| `nadeen_e`   | Student |
| `youssef.a`  | Student |
| `youssef.h`  | Student |
| `eyad_morsi` | Student |
| `abdo_saber` | Student |
| `wassem_e`   | Student |
| `admin_mona` | Admin   |

Logging in as different seeded students is the fastest way to see the Recommendations screen
change per user, since each seeded account has a different join/interaction history recorded in
the real `interactions` table.

## Project structure

```
frontend/
├── src/
│   ├── components/   # Reusable UI pieces (NavBar, cards, form fields, empty states)
│   ├── pages/        # One file per required screen (see SCREENS.md)
│   ├── context/       # AuthContext — session state, login/register/logout
│   ├── services/      # The real API client — apiClient.js (fetch wrapper, JWT header,
│   │                   error shaping) plus one file per resource (auth, communities,
│   │                   posts, comments, recommendations). Every function here is what
│   │                   changed for Milestone 3 — no page or component was rewritten.
│   ├── data/           # Milestone 2 leftovers (seed.js / db.js), unused now that the
│   │                   real backend exists. Kept only for reference.
│   ├── App.jsx         # Route definitions
│   ├── main.jsx        # Entry point
│   └── index.css       # All styling (mobile-first, responsive to 375px)
├── .env.example        # VITE_API_BASE_URL
├── index.html
├── package.json
└── vite.config.js
```

See `SCREENS.md` for which screen satisfies which functional requirement.

## What changed for Milestone 3

Only `src/services/*.js` changed. Every function kept the same name and return shape it had in
the Milestone 2 mock layer, so `src/pages` and `src/components` are untouched:

- `apiClient.js` is new — a small `fetch()` wrapper that attaches the JWT from localStorage to
  every request and normalizes errors into the `{ message, fieldErrors }` shape the forms
  already expected.
- `authService.js`, `communityService.js`, `postService.js`, `commentService.js`,
  `recommendationService.js` now call the real endpoints documented in `../backend/README.md`
  instead of reading/writing `src/data/db.js`.
- `interactionService.js` is now a no-op — the backend records interaction rows itself as a
  side effect of joining a community, viewing a post, and commenting, so the frontend no longer
  needs to log them separately.
- The session is still stored in `localStorage` (so login still survives a refresh), but it now
  holds a real JWT issued by the backend instead of a fake mock-session marker.

## API base URL

Configured via `VITE_API_BASE_URL` in `.env` (see `.env.example`). Defaults to
`http://localhost:4000/api` if unset, matching the backend's default port.

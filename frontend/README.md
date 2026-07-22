# CampusConnect — Frontend (Milestone 2)

React frontend for CampusConnect, built against a mock data layer that stands in for the
Milestone 1 PostgreSQL schema (`users`, `communities`, `memberships`, `posts`, `comments`,
`interactions`). No backend is required to run this.

## Requirements

- Node.js 18+ and npm

## Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at **http://localhost:5173** by default (Vite's dev server). `npm start` is an
alias for the same command if your grading script expects `npm start`.

No environment variables are required — the mock data layer runs entirely in the browser and
persists its state to `localStorage` (key `campusconnect_mock_db_v1`), so data you create
(new accounts, posts, comments, joins) survives a page refresh.

To reset the mock data back to the original seed at any time, open the browser console and run:

```js
window.__resetCampusConnectDB()
```

then refresh the page.

## Logging in

Register a new account from `/register`, or log in with any of the seeded accounts (all seeded
student accounts use the password `password123`; the seeded admin account `admin_mona` uses
`adminpass`):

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
change per user, since each seeded account has a different join/interaction history.

## Project structure

```
frontend/
├── src/
│   ├── components/   # Reusable UI pieces (NavBar, cards, form fields, empty states)
│   ├── pages/        # One file per required screen (see SCREENS.md)
│   ├── context/       # AuthContext — session state, login/register/logout
│   ├── services/      # The mock "API" — one file per resource (auth, communities,
│   │                   posts, comments, interactions, recommendations). Swapping these
│   │                   for real `fetch()` calls against an Express API later should not
│   │                   require changing any page or component.
│   ├── data/           # seed.js (seed data matching the Milestone 1 schema) and
│   │                   db.js (the in-memory/localStorage-backed mock database)
│   ├── App.jsx         # Route definitions
│   ├── main.jsx        # Entry point
│   └── index.css       # All styling (mobile-first, responsive to 375px)
├── index.html
├── package.json
└── vite.config.js
```

See `SCREENS.md` for which screen satisfies which functional requirement.

## Notes on the mock data layer

Every service function (`src/services/*.js`) returns a `Promise`, and every "row" is shaped
exactly like the corresponding Postgres table from Milestone 1 (same column names, same
foreign keys, same `interaction_type` enum values). This is deliberate: it's the data contract
the real Express routes will need to satisfy in a later milestone. `src/data/db.js` is the only
file that would need to be replaced with real `fetch()` calls once the backend exists.

# CampusConnect — Database Setup (Milestone 1)

## Requirements
- PostgreSQL (any recent version) installed locally
- pgAdmin (bundled with the PostgreSQL installer) or another PostgreSQL client

## Running the schema

1. Open pgAdmin and connect to your local PostgreSQL server.
2. Create a new, empty database (e.g. right-click **Databases** → **Create** → **Database**, name it `campusconnect`).
3. Right-click the new database → **Query Tool**.
4. Open `campusconnect_schema.sql`, copy its contents, and paste into the Query Tool.
5. Run it (F5 or the Execute button).

This creates all six tables (`users`, `communities`, `memberships`, `posts`, `comments`, `interactions`), sets up their constraints and foreign keys, and inserts sample seed data so the tables aren't empty.

## Files in this submission
- `campusconnect_schema.sql` — full schema, constraints, and seed data
- `campusconnect_erd.png` — entity-relationship diagram
- `CampusConnect_SRS.pdf` — requirements specification

## Notes
- Re-running the script on the same database is safe — it drops and recreates the tables from scratch each time.
- The `interactions` table enforces that each row links to either a community or a post, never both.

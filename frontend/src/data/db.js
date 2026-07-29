// DEPRECATED as of Milestone 3 — nothing in src/services imports this file
// anymore, now that a real Express/Postgres backend exists (see
// src/services/apiClient.js). Left in place, unused, in case you want to
// develop the frontend offline without the backend running; it is not part
// of the live data path.
//
// The mock data layer for CampusConnect (Milestone 2).
//
// This stood in for the Milestone 3 Express/Postgres API. It is intentionally
// shaped like the real Milestone 1 schema (same table names, same columns,
// same relationships) so that swapping this module out for real `fetch()`
// calls later should not require reshaping any component code.
//
// State is persisted to localStorage so that data created during a session
// (new users, posts, comments, joins) survives a page refresh, matching the
// "persist logged-in state across a page refresh" requirement (FR-2) and
// generally making the mock app feel real rather than resetting constantly.

import { seedData } from "./seed";

const STORAGE_KEY = "campusconnect_mock_db_v1";

function cloneSeed() {
  return JSON.parse(JSON.stringify(seedData));
}

function loadDB() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = cloneSeed();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch (err) {
    // If localStorage is unavailable or corrupted, fall back to a fresh
    // in-memory copy of the seed so the app never hard-crashes on load.
    console.warn("Mock DB failed to load from localStorage, using seed data.", err);
    return cloneSeed();
  }
}

let db = loadDB();

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn("Mock DB failed to persist to localStorage.", err);
  }
}

function nextId(collection) {
  return collection.reduce((max, row) => Math.max(max, row.id), 0) + 1;
}

export function getTable(name) {
  return db[name];
}

export function insertRow(name, row) {
  const table = db[name];
  const newRow = { id: nextId(table), ...row };
  table.push(newRow);
  persist();
  return newRow;
}

export function deleteRow(name, id) {
  const table = db[name];
  const index = table.findIndex((row) => row.id === id);
  if (index === -1) return false;
  table.splice(index, 1);
  persist();
  return true;
}

export function updateRow(name, id, changes) {
  const table = db[name];
  const row = table.find((r) => r.id === id);
  if (!row) return null;
  Object.assign(row, changes);
  persist();
  return row;
}

// Exposed for local debugging only (e.g. from the browser console:
// `window.__resetCampusConnectDB()`), not used anywhere in the UI.
export function resetDB() {
  db = cloneSeed();
  persist();
  return db;
}

if (typeof window !== "undefined") {
  window.__resetCampusConnectDB = resetDB;
}

// Thin fetch wrapper around the real Milestone 3 Express API.
//
// This is the one file every other service module goes through — the same
// "isolate all the calls in one place" pattern the mock data layer used in
// Milestone 2, just pointed at a real HTTP API instead of localStorage.
// Swapping this module (and the fetch calls in each service file) is the
// only thing that changed; no page or component was rewritten.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
const SESSION_KEY = "campusconnect_session_v1";

export function getToken() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw).token || null;
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw).user || null;
  } catch {
    return null;
  }
}

export function setSession(user, token) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

// Normalizes both network failures and non-2xx API responses into a single
// Error shape that the pages already know how to render:
//   err.message      -> a human-readable summary
//   err.fieldErrors   -> { fieldName: "message" } from the API's 400 body,
//                        or { form: "..." } for anything else
async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    const err = new Error("Could not reach the CampusConnect API. Is the backend running?");
    err.fieldErrors = { form: err.message };
    throw err;
  }

  // 204/empty-body responses (e.g. some DELETE calls) have nothing to parse.
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const message = json.message || "Something went wrong. Please try again.";
    const err = new Error(message);
    err.status = res.status;
    err.fieldErrors = json.errors || { form: message };
    throw err;
  }

  return json.data !== undefined ? json.data : json;
}

export default apiFetch;

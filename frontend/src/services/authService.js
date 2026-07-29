// Auth against the real Milestone 3 Express/Postgres API.
//
// Client-side validation here is a fast, synchronous first pass purely for
// the inline-error UX (NFR-3: errors appear within 300ms) — the backend
// re-validates everything server-side regardless (Milestone 3 FR-3), so
// this is a UX nicety, not the source of truth.

import apiFetch, { setSession, clearSession, getStoredUser } from "./apiClient";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration({ username, email, password, confirmPassword }) {
  const errors = {};
  if (!username || !username.trim()) errors.username = "Username is required.";
  else if (username.trim().length < 3) errors.username = "Username must be at least 3 characters.";

  if (!email || !email.trim()) errors.email = "Email is required.";
  else if (!EMAIL_RE.test(email.trim())) errors.email = "Enter a valid email address.";

  if (!password) errors.password = "Password is required.";
  else if (password.length < 6) errors.password = "Password must be at least 6 characters.";

  if (confirmPassword !== undefined) {
    if (!confirmPassword) errors.confirmPassword = "Please confirm your password.";
    else if (confirmPassword !== password) errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier || !identifier.trim()) errors.identifier = "Username or email is required.";
  if (!password) errors.password = "Password is required.";
  return errors;
}

export async function register({ username, email, password }) {
  const errors = validateRegistration({ username, email, password });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const data = await apiFetch("/auth/register", {
    method: "POST",
    body: { username: username.trim(), email: email.trim(), password },
    auth: false,
  });
  return data.user;
}

export async function login({ identifier, password }) {
  const errors = validateLogin({ identifier, password });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: { identifier: identifier.trim(), password },
    auth: false,
  });
  setSession(data.user, data.token);
  return data.user;
}

export function logout() {
  clearSession();
}

export function getSessionUser() {
  // Synchronous, cheap read from localStorage — used to hydrate
  // AuthContext on page load without an extra network round trip.
  // The JWT itself is verified server-side on every subsequent request;
  // if it has expired, the next authenticated call will 401 and the app
  // treats that the same as "not logged in".
  return getStoredUser();
}

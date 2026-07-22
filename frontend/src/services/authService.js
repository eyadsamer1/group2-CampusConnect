// Auth against the mock data layer.
//
// Mirrors FR-1 (register with unique email/username + password), FR-2/FR-3
// (login, session persisted across refresh), and FR-3 (protected routes).
// Every call returns a Promise so this can be swapped for real `fetch()`
// calls to an Express API later without touching any component.

import { getTable, insertRow } from "../data/db";

const SESSION_KEY = "campusconnect_session_v1";
const FAKE_LATENCY_MS = 120;

function delay(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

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

function toPublicUser(user) {
  if (!user) return null;
  // eslint-disable-next-line no-unused-vars
  const { password, ...publicUser } = user;
  return publicUser;
}

export async function register({ username, email, password }) {
  const errors = validateRegistration({ username, email, password });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const users = getTable("users");
  const trimmedUsername = username.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.username.toLowerCase() === trimmedUsername.toLowerCase())) {
    const err = new Error("Username already taken");
    err.fieldErrors = { username: "That username is already taken." };
    throw err;
  }
  if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
    const err = new Error("Email already registered");
    err.fieldErrors = { email: "An account with that email already exists." };
    throw err;
  }

  const newUser = insertRow("users", {
    username: trimmedUsername,
    email: trimmedEmail,
    password, // mock layer only — the real API hashes this with bcrypt (NFR-3)
    is_admin: false,
    created_at: new Date().toISOString(),
  });

  return delay(toPublicUser(newUser));
}

export async function login({ identifier, password }) {
  const errors = validateLogin({ identifier, password });
  if (Object.keys(errors).length > 0) {
    const err = new Error("Validation failed");
    err.fieldErrors = errors;
    throw err;
  }

  const users = getTable("users");
  const needle = identifier.trim().toLowerCase();
  const user = users.find(
    (u) => u.username.toLowerCase() === needle || u.email.toLowerCase() === needle
  );

  if (!user || user.password !== password) {
    const err = new Error("Invalid credentials");
    err.fieldErrors = { form: "Incorrect username/email or password." };
    throw err;
  }

  const publicUser = toPublicUser(user);
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: publicUser.id }));
  return delay(publicUser);
}

export function logout() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function getSessionUser() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { userId } = JSON.parse(raw);
    const user = getTable("users").find((u) => u.id === userId);
    return toPublicUser(user) || null;
  } catch {
    return null;
  }
}

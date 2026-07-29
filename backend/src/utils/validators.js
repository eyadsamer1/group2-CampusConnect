// Server-side input validation (FR-3: validated independently of whatever
// the frontend already checks). Every function returns a plain object of
// { fieldName: "message" } — an empty object means "valid".

const AppError = require("./AppError");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegistration({ username, email, password }) {
  const errors = {};
  if (!username || typeof username !== "string" || !username.trim()) {
    errors.username = "Username is required.";
  } else if (username.trim().length < 3) {
    errors.username = "Username must be at least 3 characters.";
  }

  if (!email || typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_RE.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!password || typeof password !== "string") {
    errors.password = "Password is required.";
  } else if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}

function validateLogin({ identifier, password }) {
  const errors = {};
  if (!identifier || typeof identifier !== "string" || !identifier.trim()) {
    errors.identifier = "Username or email is required.";
  }
  if (!password || typeof password !== "string") {
    errors.password = "Password is required.";
  }
  return errors;
}

function validatePost({ title, body }) {
  const errors = {};
  if (!title || typeof title !== "string" || !title.trim()) {
    errors.title = "Title is required.";
  } else if (title.trim().length > 200) {
    errors.title = "Title must be 200 characters or fewer.";
  }

  if (!body || typeof body !== "string" || !body.trim()) {
    errors.body = "Body is required.";
  }

  return errors;
}

function validateComment({ body }) {
  const errors = {};
  if (!body || typeof body !== "string" || !body.trim()) {
    errors.body = "Comment cannot be empty.";
  }
  return errors;
}

// Throws a 400 AppError if `errors` has any keys — call this right after
// building the errors object in a route handler.
function assertNoErrors(errors) {
  if (Object.keys(errors).length > 0) {
    throw new AppError("Validation failed", 400, errors);
  }
}

module.exports = {
  validateRegistration,
  validateLogin,
  validatePost,
  validateComment,
  assertNoErrors,
};

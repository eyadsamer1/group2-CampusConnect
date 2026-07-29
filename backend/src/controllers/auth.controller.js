const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/pool");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { validateRegistration, validateLogin, assertNoErrors } = require("../utils/validators");

// Never include password_hash in anything sent back to a client (FR-1).
function toPublicUser(row) {
  if (!row) return null;
  const { password_hash, ...publicUser } = row;
  return publicUser;
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, is_admin: user.is_admin },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body || {};
  const errors = validateRegistration({ username, email, password });

  const trimmedUsername = (username || "").trim();
  const trimmedEmail = (email || "").trim().toLowerCase();

  if (!errors.username) {
    const existingUsername = await db.query("SELECT id FROM users WHERE LOWER(username) = LOWER($1)", [
      trimmedUsername,
    ]);
    if (existingUsername.rows.length > 0) errors.username = "That username is already taken.";
  }
  if (!errors.email) {
    const existingEmail = await db.query("SELECT id FROM users WHERE LOWER(email) = $1", [trimmedEmail]);
    if (existingEmail.rows.length > 0) errors.email = "An account with that email already exists.";
  }

  assertNoErrors(errors);

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const result = await db.query(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, username, email, is_admin, created_at`,
    [trimmedUsername, trimmedEmail, passwordHash]
  );

  res.status(201).json({ status: "success", data: { user: toPublicUser(result.rows[0]) } });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body || {};
  const errors = validateLogin({ identifier, password });
  assertNoErrors(errors);

  const needle = identifier.trim().toLowerCase();
  const result = await db.query(
    `SELECT * FROM users WHERE LOWER(username) = $1 OR LOWER(email) = $1`,
    [needle]
  );
  const user = result.rows[0];

  if (!user) {
    throw new AppError("Incorrect username/email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AppError("Incorrect username/email or password.", 401);
  }

  const token = signToken(user);
  res.status(200).json({ status: "success", data: { user: toPublicUser(user), token } });
});

module.exports = { register, login, toPublicUser };

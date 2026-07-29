// JWT verification middleware (FR-2: issue a JWT on login, reject protected
// routes that omit a valid token).
//
// Two flavors are exported:
//   - requireAuth: 401s if there's no valid token. Use on every route that
//     needs to know who the caller is (join, post, comment, delete, /me,
//     /recommendations).
//   - optionalAuth: attaches req.user if a valid token is present, but does
//     not reject the request if it's missing. Used on public GET routes
//     (community list, single post) that still want to know "is this user
//     a member?" / "log a view for this user" when they happen to be
//     logged in.

const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

function extractToken(req) {
  const header = req.headers["authorization"];
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim();
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError("Missing or invalid authentication token.", 401));
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, username: payload.username, is_admin: !!payload.is_admin };
    next();
  } catch (err) {
    next(new AppError("Missing or invalid authentication token.", 401));
  }
}

function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, username: payload.username, is_admin: !!payload.is_admin };
  } catch (err) {
    req.user = null;
  }
  next();
}

module.exports = { requireAuth, optionalAuth };

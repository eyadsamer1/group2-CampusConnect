// Central error handler — every route either throws/next()s an AppError
// (known, "operational" error with an intended status code) or lets an
// unexpected exception bubble up, which we catch here as a genuine 500
// (FR-7: 500 only for genuine server errors).

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isOperational = !!err.isOperational;

  if (!isOperational) {
    // Not one of our AppErrors — log the full thing server-side, but never
    // leak internals (stack traces, driver error text) to the client.
    console.error("Unexpected error:", err);
  }

  res.status(statusCode).json({
    status: "error",
    message: isOperational ? err.message : "Something went wrong on our end.",
    ...(err.fieldErrors ? { errors: err.fieldErrors } : {}),
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({ status: "error", message: `No route for ${req.method} ${req.originalUrl}` });
}

module.exports = { errorHandler, notFoundHandler };

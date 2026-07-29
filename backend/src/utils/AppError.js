// A plain error subclass that carries an HTTP status code, so route
// handlers can `throw new AppError("message", 404)` and the central error
// handler (middleware/errorHandler.js) knows exactly what status/JSON shape
// to send back (FR-7: appropriate status codes throughout).
class AppError extends Error {
  constructor(message, statusCode = 500, fieldErrors = null) {
    super(message);
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
    this.isOperational = true;
  }
}

module.exports = AppError;

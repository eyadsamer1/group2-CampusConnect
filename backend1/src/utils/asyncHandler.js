// Wraps an async route handler so a rejected promise (e.g. a failed DB
// query) is forwarded to Express's error-handling middleware instead of
// crashing the process or hanging the request.
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;

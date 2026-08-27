/**
 * Custom error class so controllers can throw errors with a specific
 * HTTP status code, and a single error middleware can format them all
 * consistently.
 */
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;

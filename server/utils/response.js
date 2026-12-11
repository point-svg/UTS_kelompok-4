class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Send standardized JSON success response.
 */
const sendSuccess = (res, statusCode = 200, message = 'Berhasil', data = null, meta = undefined) => {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta !== undefined) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
};

/**
 * Send standardized JSON error response.
 */
const sendError = (res, statusCode = 500, message = 'Terjadi kesalahan pada server', errors = undefined) => {
  const payload = {
    success: false,
    message,
  };
  if (errors !== undefined) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
};

module.exports = {
  AppError,
  sendSuccess,
  sendError,
};

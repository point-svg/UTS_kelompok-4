const { sendError } = require('../utils/response');

/**
 * Centralized Express error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan internal pada server.';
  let errors;

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const details = Object.values(err.errors).map((item) => item.message);
    message = details[0] || 'Data yang dikirim tidak valid.';
    errors = details;
  }

  // Mongoose Invalid ObjectId (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Format ID tidak valid untuk field ${err.path}.`;
  }

  // MongoDB Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 400;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'data';
    message = `Data ${duplicateField} sudah terdaftar dan tidak boleh duplikat.`;
  }

  // Multer File Upload Errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Ukuran file maksimal adalah 5 MB.';
    } else {
      message = `Gagal mengunggah file: ${err.message}`;
    }
  }

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[Server Error]', err);
  }

  return sendError(res, statusCode, message, errors);
};

module.exports = errorHandler;

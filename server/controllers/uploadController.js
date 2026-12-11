const { AppError, sendSuccess } = require('../utils/response');

/**
 * POST /api/upload
 */
const uploadImage = (req, res, next) => {
  if (!req.file) {
    return next(new AppError('File gambar wajib dipilih untuk diunggah.', 400));
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return sendSuccess(res, 201, 'File berhasil diunggah.', {
    url: fileUrl,
    filename: req.file.filename,
    size: req.file.size,
  });
};

module.exports = { uploadImage };

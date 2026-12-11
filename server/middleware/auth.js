const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/response');

/**
 * Verify JWT bearer token and attach authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    let token = '';
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('Akses ditolak. Silakan login terlebih dahulu.', 401));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new AppError('JWT_SECRET belum dikonfigurasi pada server.', 500));
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new AppError('Akun pengguna tidak ditemukan.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Akun Anda sedang dinonaktifkan. Hubungi pengelola kos.', 403));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Sesi login tidak valid atau telah berakhir. Silakan login ulang.', 401));
    }
    next(error);
  }
};

/**
 * Restrict route access to specific user roles.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('Anda tidak memiliki izin untuk mengakses atau mengubah sumber daya ini.', 403)
      );
    }
    next();
  };
};

module.exports = { protect, authorize };

const User = require('../models/User');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/users (Owner only - manage admin accounts & staff)
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'all') {
      filter.role = role;
    } else {
      filter.role = { $in: ['owner', 'admin'] };
    }

    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Data akun pengguna berhasil diambil.', users);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users (Owner only - create admin account)
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'admin', phone = '', isActive = true } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Nama, email, dan password wajib diisi.', 400));
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return next(new AppError('Email sudah digunakan oleh akun lain.', 400));
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role: ['owner', 'admin', 'tenant'].includes(role) ? role : 'admin',
      phone: String(phone).trim(),
      isActive: Boolean(isActive),
    });

    const safeUser = await User.findById(user._id).select('-password');
    return sendSuccess(res, 201, 'Akun admin berhasil dibuat.', safeUser);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/:id (Owner only)
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role, isActive, password } = req.body;

    const user = await User.findById(id).select('+password');
    if (!user) {
      return next(new AppError('Akun pengguna tidak ditemukan.', 404));
    }

    if (String(user._id) === String(req.user._id) && isActive === false) {
      return next(new AppError('Anda tidak dapat menonaktifkan akun Anda sendiri.', 400));
    }

    if (name !== undefined) user.name = String(name).trim();
    if (email !== undefined) user.email = String(email).toLowerCase().trim();
    if (phone !== undefined) user.phone = String(phone).trim();
    if (role !== undefined && ['owner', 'admin', 'tenant'].includes(role)) user.role = role;
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (password && String(password).trim().length >= 6) {
      user.password = String(password).trim();
    } else if (password && String(password).trim().length > 0) {
      return next(new AppError('Password baru minimal 6 karakter.', 400));
    }

    await user.save();
    const safeUser = await User.findById(user._id).select('-password');
    return sendSuccess(res, 200, 'Data akun pengguna berhasil diperbarui.', safeUser);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id (Owner only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (String(id) === String(req.user._id)) {
      return next(new AppError('Anda tidak dapat menghapus akun Anda sendiri.', 400));
    }

    const user = await User.findById(id);
    if (!user) {
      return next(new AppError('Akun pengguna tidak ditemukan.', 404));
    }

    if (user.role === 'owner') {
      const ownerCount = await User.countDocuments({ role: 'owner' });
      if (ownerCount <= 1) {
        return next(new AppError('Minimal harus ada satu akun Owner aktif.', 400));
      }
    }

    await User.findByIdAndDelete(id);
    return sendSuccess(res, 200, 'Akun pengguna berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
};

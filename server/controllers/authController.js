const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const { AppError, sendSuccess } = require('../utils/response');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Email dan password wajib diisi.', 400));
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return next(new AppError('Email atau password salah.', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Akun Anda sedang dinonaktifkan. Hubungi pemilik atau admin kos.', 403));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Email atau password salah.', 401));
    }

    const token = signToken(user._id);

    let tenantProfile = null;
    if (user.role === 'tenant') {
      tenantProfile = await Tenant.findOne({ user: user._id })
        .populate('room', 'roomNumber roomType price floor areaSize status facilities')
        .populate('property', 'name address managerName managerContact');
    }

    const safeUser = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    return sendSuccess(res, 200, 'Login berhasil.', {
      token,
      user: safeUser,
      tenantProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    let tenantProfile = null;
    if (req.user.role === 'tenant') {
      tenantProfile = await Tenant.findOne({ user: req.user._id })
        .populate('room', 'roomNumber roomType price floor areaSize status facilities photoUrl description')
        .populate('property', 'name address managerName managerContact facilities');
    }

    return sendSuccess(res, 200, 'Profil pengguna berhasil diambil.', {
      user: req.user,
      tenantProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatarUrl } = req.body;

    if (name !== undefined && String(name).trim().length < 2) {
      return next(new AppError('Nama minimal 2 karakter.', 400));
    }

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (avatarUrl !== undefined) updates.avatarUrl = String(avatarUrl).trim();

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (req.user.role === 'tenant') {
      const tenantUpdates = {};
      if (updates.name) tenantUpdates.fullName = updates.name;
      if (updates.phone !== undefined) tenantUpdates.phone = updates.phone;
      if (Object.keys(tenantUpdates).length > 0) {
        await Tenant.findOneAndUpdate({ user: req.user._id }, tenantUpdates);
      }
    }

    return sendSuccess(res, 200, 'Profil berhasil diperbarui.', updatedUser);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/password
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new AppError('Password saat ini dan password baru wajib diisi.', 400));
    }

    if (String(newPassword).length < 6) {
      return next(new AppError('Password baru minimal 6 karakter.', 400));
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Password saat ini tidak sesuai.', 400));
    }

    user.password = newPassword;
    await user.save();

    return sendSuccess(res, 200, 'Password berhasil diperbarui.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  getMe,
  updateProfile,
  changePassword,
};

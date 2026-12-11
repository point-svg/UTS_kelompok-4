const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nama lengkap wajib diisi.'],
      trim: true,
      minlength: [2, 'Nama minimal 2 karakter.'],
      maxlength: [100, 'Nama maksimal 100 karakter.'],
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format email tidak valid.'],
    },
    password: {
      type: String,
      required: [true, 'Password wajib diisi.'],
      minlength: [6, 'Password minimal 6 karakter.'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ['owner', 'admin', 'tenant'],
        message: 'Role harus salah satu dari owner, admin, atau tenant.',
      },
      default: 'tenant',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

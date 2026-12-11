const mongoose = require('mongoose');

const rentalHistorySchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, trim: true },
    propertyName: { type: String, trim: true, default: '' },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, default: null },
    monthlyRent: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const tenantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    fullName: {
      type: String,
      required: [true, 'Nama lengkap penghuni wajib diisi.'],
      trim: true,
      maxlength: [120, 'Nama maksimal 120 karakter.'],
    },
    email: {
      type: String,
      required: [true, 'Email penghuni wajib diisi.'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Format email penghuni tidak valid.'],
    },
    phone: {
      type: String,
      required: [true, 'Nomor telepon penghuni wajib diisi.'],
      trim: true,
    },
    identityNumber: {
      type: String,
      required: [true, 'Nomor identitas (demo) wajib diisi.'],
      trim: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      default: null,
    },
    checkInDate: {
      type: Date,
      required: [true, 'Tanggal masuk wajib diisi.'],
    },
    checkOutDate: {
      type: Date,
      default: null,
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Harga sewa bulanan wajib diisi.'],
      min: [0, 'Harga sewa tidak boleh negatif.'],
    },
    status: {
      type: String,
      enum: {
        values: ['Aktif', 'Keluar', 'Menunggu'],
        message: 'Status penghuni harus Aktif, Keluar, atau Menunggu.',
      },
      default: 'Aktif',
    },
    emergencyContact: {
      type: String,
      trim: true,
      default: '',
    },
    rentalHistory: {
      type: [rentalHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

tenantSchema.index({ email: 1 });
tenantSchema.index({ status: 1 });
tenantSchema.index({ user: 1 });

module.exports = mongoose.model('Tenant', tenantSchema);

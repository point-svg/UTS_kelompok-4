const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Nama properti kos wajib diisi.'],
      trim: true,
      maxlength: [120, 'Nama properti maksimal 120 karakter.'],
    },
    address: {
      type: String,
      required: [true, 'Alamat properti wajib diisi.'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    facilities: {
      type: [String],
      default: [],
    },
    managerName: {
      type: String,
      trim: true,
      default: 'Pengelola Kos',
    },
    managerContact: {
      type: String,
      required: [true, 'Kontak pengelola wajib diisi.'],
      trim: true,
    },
    photoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Pemilik properti wajib ditentukan.'],
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ name: 1 });

module.exports = mongoose.model('Property', propertySchema);

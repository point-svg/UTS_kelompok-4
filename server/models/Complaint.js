const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Judul pengaduan wajib diisi.'],
      trim: true,
      maxlength: [150, 'Judul pengaduan maksimal 150 karakter.'],
    },
    category: {
      type: String,
      enum: {
        values: ['Kerusakan fasilitas', 'Air', 'Listrik', 'Kebersihan', 'Keamanan', 'Lainnya'],
        message: 'Kategori pengaduan tidak valid.',
      },
      required: [true, 'Kategori pengaduan wajib dipilih.'],
    },
    description: {
      type: String,
      required: [true, 'Deskripsi pengaduan wajib diisi.'],
      trim: true,
    },
    photoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    reportDate: {
      type: Date,
      default: Date.now,
    },
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Penghuni pelapor wajib tercatat.'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['Baru', 'Diproses', 'Selesai', 'Ditolak'],
        message: 'Status pengaduan harus Baru, Diproses, Selesai, atau Ditolak.',
      },
      default: 'Baru',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

complaintSchema.index({ tenant: 1, status: 1 });
complaintSchema.index({ reportDate: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);

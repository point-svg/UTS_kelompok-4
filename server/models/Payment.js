const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    tenant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Penghuni wajib dipilih.'],
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: [true, 'Kamar wajib dipilih.'],
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Properti wajib dipilih.'],
    },
    billingMonth: {
      type: String,
      required: [true, 'Periode tagihan (YYYY-MM) wajib diisi.'],
      match: [/^\d{4}-\d{2}$/, 'Format periode tagihan harus YYYY-MM, contoh: 2026-12.'],
    },
    amount: {
      type: Number,
      required: [true, 'Nominal tagihan wajib diisi.'],
      min: [0, 'Nominal tagihan tidak boleh negatif.'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Tanggal jatuh tempo wajib diisi.'],
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ['Transfer Bank', 'Tunai', 'QRIS Manual'],
      default: 'Transfer Bank',
    },
    proofUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Belum dibayar', 'Menunggu verifikasi', 'Lunas', 'Terlambat', 'Ditolak'],
        message: 'Status pembayaran tidak valid.',
      },
      default: 'Belum dibayar',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ tenant: 1, billingMonth: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);

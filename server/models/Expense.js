const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Properti wajib dipilih.'],
    },
    title: {
      type: String,
      required: [true, 'Judul pengeluaran wajib diisi.'],
      trim: true,
      maxlength: [150, 'Judul pengeluaran maksimal 150 karakter.'],
    },
    category: {
      type: String,
      enum: {
        values: ['Listrik', 'Air', 'Internet', 'Perawatan', 'Kebersihan', 'Gaji', 'Lainnya'],
        message: 'Kategori pengeluaran tidak valid.',
      },
      required: [true, 'Kategori pengeluaran wajib dipilih.'],
    },
    amount: {
      type: Number,
      required: [true, 'Nominal pengeluaran wajib diisi.'],
      min: [1, 'Nominal pengeluaran harus lebih dari 0.'],
    },
    date: {
      type: Date,
      required: [true, 'Tanggal pengeluaran wajib diisi.'],
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ date: -1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);

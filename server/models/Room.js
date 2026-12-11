const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Nomor kamar wajib diisi.'],
      trim: true,
      maxlength: [20, 'Nomor kamar maksimal 20 karakter.'],
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: [true, 'Properti kos wajib dipilih.'],
    },
    roomType: {
      type: String,
      enum: {
        values: ['Standard', 'Deluxe', 'VIP', 'Studio'],
        message: 'Tipe kamar tidak valid.',
      },
      required: [true, 'Tipe kamar wajib dipilih.'],
    },
    price: {
      type: Number,
      required: [true, 'Harga sewa wajib diisi.'],
      min: [0, 'Harga sewa tidak boleh negatif.'],
    },
    floor: {
      type: Number,
      required: [true, 'Lantai kamar wajib diisi.'],
      min: [1, 'Lantai minimal 1.'],
    },
    areaSize: {
      type: String,
      required: [true, 'Luas kamar wajib diisi.'],
      trim: true,
    },
    facilities: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    photoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Kosong', 'Terisi', 'Dipesan', 'Maintenance'],
        message: 'Status kamar harus Kosong, Terisi, Dipesan, atau Maintenance.',
      },
      default: 'Kosong',
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ property: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ status: 1, roomType: 1 });

module.exports = mongoose.model('Room', roomSchema);

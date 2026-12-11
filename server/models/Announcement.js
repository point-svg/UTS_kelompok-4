const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Judul pengumuman wajib diisi.'],
      trim: true,
      maxlength: [150, 'Judul pengumuman maksimal 150 karakter.'],
    },
    content: {
      type: String,
      required: [true, 'Isi pengumuman wajib diisi.'],
      trim: true,
    },
    targetRole: {
      type: String,
      enum: {
        values: ['all', 'tenant', 'admin'],
        message: 'Target penerima harus all, tenant, atau admin.',
      },
      default: 'all',
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      default: null,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ publishedAt: -1, targetRole: 1 });

module.exports = mongoose.model('Announcement', announcementSchema);

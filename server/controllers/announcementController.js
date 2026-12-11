const Announcement = require('../models/Announcement');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/announcements
 */
const getAnnouncements = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'tenant') {
      filter.targetRole = { $in: ['all', 'tenant'] };
    } else if (req.user.role === 'admin') {
      filter.targetRole = { $in: ['all', 'admin', 'tenant'] };
    }

    const announcements = await Announcement.find(filter)
      .populate('property', 'name')
      .populate('createdBy', 'name role')
      .sort({ isPinned: -1, publishedAt: -1 });

    return sendSuccess(res, 200, 'Data pengumuman berhasil diambil.', announcements);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/announcements
 */
const createAnnouncement = async (req, res, next) => {
  try {
    const { title, content, targetRole = 'all', property = null, isPinned = false, publishedAt } = req.body;

    if (!title || !content) {
      return next(new AppError('Judul dan isi pengumuman wajib diisi.', 400));
    }

    const announcement = await Announcement.create({
      title: String(title).trim(),
      content: String(content).trim(),
      targetRole,
      property: property || null,
      isPinned: Boolean(isPinned),
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
      createdBy: req.user._id,
    });

    const populated = await Announcement.findById(announcement._id)
      .populate('property', 'name')
      .populate('createdBy', 'name role');

    return sendSuccess(res, 201, 'Pengumuman berhasil dipublikasikan.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/announcements/:id
 */
const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return next(new AppError('Pengumuman tidak ditemukan.', 404));
    }

    const { title, content, targetRole, property, isPinned, publishedAt } = req.body;
    if (title !== undefined) announcement.title = String(title).trim();
    if (content !== undefined) announcement.content = String(content).trim();
    if (targetRole !== undefined) announcement.targetRole = targetRole;
    if (property !== undefined) announcement.property = property || null;
    if (isPinned !== undefined) announcement.isPinned = Boolean(isPinned);
    if (publishedAt !== undefined) announcement.publishedAt = new Date(publishedAt);

    await announcement.save();
    const populated = await Announcement.findById(announcement._id)
      .populate('property', 'name')
      .populate('createdBy', 'name role');

    return sendSuccess(res, 200, 'Pengumuman berhasil diperbarui.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/announcements/:id
 */
const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return next(new AppError('Pengumuman tidak ditemukan.', 404));
    }

    await Announcement.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Pengumuman berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};

const Complaint = require('../models/Complaint');
const Tenant = require('../models/Tenant');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/complaints
 */
const getComplaints = async (req, res, next) => {
  try {
    const { status = 'all', category = 'all', search = '' } = req.query;
    const filter = {};

    if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ user: req.user._id });
      if (!tenant) {
        return sendSuccess(res, 200, 'Belum ada data pengaduan untuk akun Anda.', []);
      }
      filter.tenant = tenant._id;
    }

    if (status && status !== 'all') filter.status = status;
    if (category && category !== 'all') filter.category = category;

    if (search && String(search).trim() !== '') {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const complaints = await Complaint.find(filter)
      .populate('tenant', 'fullName phone email')
      .populate('room', 'roomNumber roomType floor')
      .sort({ reportDate: -1, createdAt: -1 });

    return sendSuccess(res, 200, 'Data pengaduan berhasil diambil.', complaints);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/complaints/:id
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('tenant', 'fullName phone email')
      .populate('room', 'roomNumber roomType floor');

    if (!complaint) {
      return next(new AppError('Data pengaduan tidak ditemukan.', 404));
    }

    if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ user: req.user._id });
      if (!tenant || String(complaint.tenant?._id) !== String(tenant._id)) {
        return next(new AppError('Anda tidak berhak melihat pengaduan penghuni lain.', 403));
      }
    }

    return sendSuccess(res, 200, 'Detail pengaduan berhasil diambil.', complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/complaints
 */
const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, photoUrl = '', tenant: bodyTenantId } = req.body;

    if (!title || !category || !description) {
      return next(new AppError('Judul, kategori, dan deskripsi pengaduan wajib diisi.', 400));
    }

    let tenantDoc = null;
    if (req.user.role === 'tenant') {
      tenantDoc = await Tenant.findOne({ user: req.user._id });
      if (!tenantDoc) {
        return next(
          new AppError('Profil penghuni belum terhubung dengan akun Anda. Hubungi admin kos.', 400)
        );
      }
    } else {
      if (!bodyTenantId) {
        return next(new AppError('Penghuni pelapor wajib dipilih.', 400));
      }
      tenantDoc = await Tenant.findById(bodyTenantId);
      if (!tenantDoc) {
        return next(new AppError('Penghuni tidak ditemukan.', 404));
      }
    }

    const complaint = await Complaint.create({
      title: String(title).trim(),
      category,
      description: String(description).trim(),
      photoUrl: String(photoUrl).trim(),
      reportDate: new Date(),
      tenant: tenantDoc._id,
      room: tenantDoc.room || null,
      status: 'Baru',
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('tenant', 'fullName phone email')
      .populate('room', 'roomNumber roomType floor');

    return sendSuccess(res, 201, 'Pengaduan berhasil dikirim.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/complaints/:id
 */
const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return next(new AppError('Data pengaduan tidak ditemukan.', 404));
    }

    const { status, adminNotes, title, category, description } = req.body;

    if (req.user.role === 'tenant') {
      const tenant = await Tenant.findOne({ user: req.user._id });
      if (!tenant || String(complaint.tenant) !== String(tenant._id)) {
        return next(new AppError('Anda tidak berhak mengubah pengaduan penghuni lain.', 403));
      }
      if (complaint.status !== 'Baru') {
        return next(new AppError('Pengaduan yang sudah diproses tidak dapat diedit.', 400));
      }
      if (title !== undefined) complaint.title = String(title).trim();
      if (category !== undefined) complaint.category = category;
      if (description !== undefined) complaint.description = String(description).trim();
    } else {
      if (status !== undefined) {
        complaint.status = status;
        if (status === 'Selesai') {
          complaint.resolvedAt = new Date();
        }
      }
      if (adminNotes !== undefined) complaint.adminNotes = String(adminNotes).trim();
      if (title !== undefined) complaint.title = String(title).trim();
      if (category !== undefined) complaint.category = category;
      if (description !== undefined) complaint.description = String(description).trim();
    }

    await complaint.save();
    const populated = await Complaint.findById(complaint._id)
      .populate('tenant', 'fullName phone email')
      .populate('room', 'roomNumber roomType floor');

    return sendSuccess(res, 200, 'Pengaduan berhasil diperbarui.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/complaints/:id
 */
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return next(new AppError('Data pengaduan tidak ditemukan.', 404));
    }

    await Complaint.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Pengaduan berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateComplaint,
  deleteComplaint,
};

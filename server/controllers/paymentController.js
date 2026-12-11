const Payment = require('../models/Payment');
const Tenant = require('../models/Tenant');
const { AppError, sendSuccess } = require('../utils/response');

const resolveTenantForUser = async (userId) => {
  return Tenant.findOne({ user: userId });
};

/**
 * GET /api/payments
 */
const getPayments = async (req, res, next) => {
  try {
    const { status = 'all', billingMonth = '', search = '' } = req.query;
    const filter = {};

    if (req.user.role === 'tenant') {
      const tenant = await resolveTenantForUser(req.user._id);
      if (!tenant) {
        return sendSuccess(res, 200, 'Belum ada data tagihan untuk akun Anda.', []);
      }
      filter.tenant = tenant._id;
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (billingMonth && String(billingMonth).trim() !== '') {
      filter.billingMonth = String(billingMonth).trim();
    }

    let payments = await Payment.find(filter)
      .populate('tenant', 'fullName email phone')
      .populate('room', 'roomNumber roomType')
      .populate('property', 'name')
      .populate('verifiedBy', 'name role')
      .sort({ billingMonth: -1, createdAt: -1 })
      .lean();

    if (search && String(search).trim() !== '') {
      const keyword = String(search).trim().toLowerCase();
      payments = payments.filter(
        (p) =>
          p.tenant?.fullName?.toLowerCase().includes(keyword) ||
          p.room?.roomNumber?.toLowerCase().includes(keyword) ||
          p.billingMonth?.includes(keyword)
      );
    }

    return sendSuccess(res, 200, 'Data pembayaran berhasil diambil.', payments);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/payments/:id
 */
const getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('tenant', 'fullName email phone user')
      .populate('room', 'roomNumber roomType price')
      .populate('property', 'name address')
      .populate('verifiedBy', 'name role');

    if (!payment) {
      return next(new AppError('Data pembayaran tidak ditemukan.', 404));
    }

    if (req.user.role === 'tenant') {
      const tenant = await resolveTenantForUser(req.user._id);
      if (!tenant || String(payment.tenant?._id) !== String(tenant._id)) {
        return next(new AppError('Anda tidak berhak melihat tagihan penghuni lain.', 403));
      }
    }

    return sendSuccess(res, 200, 'Detail pembayaran berhasil diambil.', payment);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/payments (Owner/Admin)
 * Supports single bill creation or bulk generation for all active tenants (bulkGenerate: true).
 */
const createPayment = async (req, res, next) => {
  try {
    const {
      bulkGenerate = false,
      tenant: tenantId,
      billingMonth,
      amount,
      dueDate,
      paymentMethod = 'Transfer Bank',
      status = 'Belum dibayar',
      notes = '',
    } = req.body;

    if (!billingMonth || !dueDate) {
      return next(new AppError('Periode tagihan (YYYY-MM) dan tanggal jatuh tempo wajib diisi.', 400));
    }

    if (bulkGenerate) {
      const activeTenants = await Tenant.find({ status: 'Aktif', room: { $ne: null } });
      if (activeTenants.length === 0) {
        return next(new AppError('Tidak ada penghuni aktif dengan kamar untuk dibuatkan tagihan.', 400));
      }

      const existingBills = await Payment.find({ billingMonth }).select('tenant');
      const billedTenantIds = new Set(existingBills.map((b) => String(b.tenant)));

      const billsToInsert = activeTenants
        .filter((t) => !billedTenantIds.has(String(t._id)))
        .map((t) => ({
          tenant: t._id,
          room: t.room,
          property: t.property,
          billingMonth,
          amount: t.monthlyRent,
          dueDate: new Date(dueDate),
          paymentMethod: 'Transfer Bank',
          status: 'Belum dibayar',
          notes: notes || `Tagihan sewa kamar bulan ${billingMonth}`,
        }));

      if (billsToInsert.length === 0) {
        return next(
          new AppError(`Semua penghuni aktif sudah memiliki tagihan untuk periode ${billingMonth}.`, 400)
        );
      }

      const created = await Payment.insertMany(billsToInsert);
      return sendSuccess(
        res,
        201,
        `Berhasil membuat ${created.length} tagihan bulanan untuk periode ${billingMonth}.`,
        created
      );
    }

    if (!tenantId) {
      return next(new AppError('Penghuni wajib dipilih untuk membuat tagihan.', 400));
    }

    const tenantDoc = await Tenant.findById(tenantId);
    if (!tenantDoc) {
      return next(new AppError('Penghuni tidak ditemukan.', 404));
    }
    if (!tenantDoc.room || !tenantDoc.property) {
      return next(new AppError('Penghuni belum memiliki kamar yang ditetapkan.', 400));
    }

    const billAmount = amount !== undefined && amount !== '' ? Number(amount) : tenantDoc.monthlyRent;
    if (Number.isNaN(billAmount) || billAmount < 0) {
      return next(new AppError('Nominal tagihan harus berupa angka yang valid.', 400));
    }

    const payment = await Payment.create({
      tenant: tenantDoc._id,
      room: tenantDoc.room,
      property: tenantDoc.property,
      billingMonth,
      amount: billAmount,
      dueDate: new Date(dueDate),
      paymentMethod,
      status,
      paidAt: status === 'Lunas' ? new Date() : null,
      verifiedBy: status === 'Lunas' ? req.user._id : null,
      notes: String(notes).trim(),
    });

    const populated = await Payment.findById(payment._id)
      .populate('tenant', 'fullName email phone')
      .populate('room', 'roomNumber roomType')
      .populate('property', 'name');

    return sendSuccess(res, 201, 'Tagihan pembayaran berhasil dibuat.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/payments/:id
 * - Tenant: can only submit proofUrl & paymentMethod for own bill (sets status = 'Menunggu verifikasi')
 * - Owner/Admin: can verify ('Lunas'), reject ('Ditolak'), or update bill details
 */
const updatePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return next(new AppError('Data pembayaran tidak ditemukan.', 404));
    }

    if (req.user.role === 'tenant') {
      const tenant = await resolveTenantForUser(req.user._id);
      if (!tenant || String(payment.tenant) !== String(tenant._id)) {
        return next(new AppError('Anda tidak berhak mengubah tagihan penghuni lain.', 403));
      }

      if (payment.status === 'Lunas') {
        return next(new AppError('Tagihan yang sudah lunas tidak dapat diubah.', 400));
      }

      const { proofUrl, paymentMethod, notes } = req.body;
      if (!proofUrl || String(proofUrl).trim() === '') {
        return next(new AppError('Bukti transfer wajib dilampirkan.', 400));
      }

      payment.proofUrl = String(proofUrl).trim();
      if (paymentMethod) payment.paymentMethod = paymentMethod;
      if (notes !== undefined) payment.notes = String(notes).trim();
      payment.status = 'Menunggu verifikasi';
      payment.rejectionReason = '';
      payment.paidAt = new Date();

      await payment.save();
      const updated = await Payment.findById(payment._id)
        .populate('tenant', 'fullName email phone')
        .populate('room', 'roomNumber roomType')
        .populate('property', 'name');

      return sendSuccess(
        res,
        200,
        'Bukti pembayaran berhasil dikirim dan sedang menunggu verifikasi admin.',
        updated
      );
    }

    // Owner / Admin flow
    const { amount, dueDate, paymentMethod, proofUrl, status, notes, rejectionReason } = req.body;

    if (amount !== undefined) payment.amount = Number(amount);
    if (dueDate !== undefined) payment.dueDate = new Date(dueDate);
    if (paymentMethod !== undefined) payment.paymentMethod = paymentMethod;
    if (proofUrl !== undefined) payment.proofUrl = String(proofUrl).trim();
    if (notes !== undefined) payment.notes = String(notes).trim();
    if (rejectionReason !== undefined) payment.rejectionReason = String(rejectionReason).trim();

    if (status !== undefined) {
      payment.status = status;
      if (status === 'Lunas') {
        payment.verifiedBy = req.user._id;
        payment.paidAt = payment.paidAt || new Date();
        payment.rejectionReason = '';
      } else if (status === 'Ditolak') {
        payment.verifiedBy = req.user._id;
      }
    }

    await payment.save();
    const updated = await Payment.findById(payment._id)
      .populate('tenant', 'fullName email phone')
      .populate('room', 'roomNumber roomType')
      .populate('property', 'name')
      .populate('verifiedBy', 'name role');

    return sendSuccess(res, 200, 'Status pembayaran berhasil diperbarui.', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/payments/:id (Owner/Admin)
 */
const deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return next(new AppError('Data pembayaran tidak ditemukan.', 404));
    }

    await Payment.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Data pembayaran berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
};

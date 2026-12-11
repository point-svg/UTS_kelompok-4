const Property = require('../models/Property');
const Room = require('../models/Room');
const Tenant = require('../models/Tenant');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');
const Complaint = require('../models/Complaint');
const Announcement = require('../models/Announcement');
const { sendSuccess } = require('../utils/response');

const MONTH_NAMES_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const getCurrentMonthKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const buildManagementDashboardData = async () => {
  const currentMonth = getCurrentMonthKey();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [
    totalProperties,
    rooms,
    activeTenants,
    monthlyPaidPayments,
    unpaidPayments,
    pendingVerificationCount,
    monthlyExpenses,
    openComplaints,
    recentPayments,
    recentComplaints,
    recentAnnouncements,
  ] = await Promise.all([
    Property.countDocuments(),
    Room.find().select('status roomType price').lean(),
    Tenant.countDocuments({ status: 'Aktif' }),
    Payment.find({ status: 'Lunas', billingMonth: currentMonth }).select('amount').lean(),
    Payment.find({ status: { $in: ['Belum dibayar', 'Terlambat', 'Menunggu verifikasi'] } })
      .select('amount status')
      .lean(),
    Payment.countDocuments({ status: 'Menunggu verifikasi' }),
    Expense.find({ date: { $gte: startOfMonth, $lt: endOfMonth } }).select('amount').lean(),
    Complaint.countDocuments({ status: { $in: ['Baru', 'Diproses'] } }),
    Payment.find()
      .populate('tenant', 'fullName')
      .populate('room', 'roomNumber')
      .sort({ updatedAt: -1 })
      .limit(5)
      .lean(),
    Complaint.find()
      .populate('tenant', 'fullName')
      .populate('room', 'roomNumber')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Announcement.find().sort({ isPinned: -1, publishedAt: -1 }).limit(3).lean(),
  ]);

  const totalRooms = rooms.length;
  const occupiedRooms = rooms.filter((r) => r.status === 'Terisi').length;
  const emptyRooms = rooms.filter((r) => r.status === 'Kosong').length;
  const bookedRooms = rooms.filter((r) => r.status === 'Dipesan').length;
  const maintenanceRooms = rooms.filter((r) => r.status === 'Maintenance').length;

  const monthlyIncome = monthlyPaidPayments.reduce((sum, p) => sum + p.amount, 0);
  const monthlyExpenseTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);
  const unpaidCount = unpaidPayments.length;
  const unpaidAmount = unpaidPayments.reduce((sum, p) => sum + p.amount, 0);

  // Build 6-month revenue & expense chart from real DB records
  const chartSeries = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const monthKey = `${y}-${String(m).padStart(2, '0')}`;
    const nextMonthStart = new Date(y, m, 1);

    const [paidInMonth, expenseInMonth] = await Promise.all([
      Payment.find({ status: 'Lunas', billingMonth: monthKey }).select('amount').lean(),
      Expense.find({ date: { $gte: d, $lt: nextMonthStart } }).select('amount').lean(),
    ]);

    chartSeries.push({
      monthKey,
      label: `${MONTH_NAMES_ID[m - 1]} ${String(y).slice(-2)}`,
      income: paidInMonth.reduce((sum, item) => sum + item.amount, 0),
      expense: expenseInMonth.reduce((sum, item) => sum + item.amount, 0),
    });
  }

  return {
    stats: {
      totalProperties,
      totalRooms,
      occupiedRooms,
      emptyRooms,
      bookedRooms,
      maintenanceRooms,
      occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0,
      activeTenants,
      monthlyIncome,
      monthlyExpense: monthlyExpenseTotal,
      netProfit: monthlyIncome - monthlyExpenseTotal,
      unpaidCount,
      unpaidAmount,
      pendingVerificationCount,
      openComplaints,
    },
    chartSeries,
    recentPayments,
    recentComplaints,
    recentAnnouncements,
  };
};

/**
 * GET /api/dashboard/owner
 */
const getOwnerDashboard = async (req, res, next) => {
  try {
    const data = await buildManagementDashboardData();
    return sendSuccess(res, 200, 'Data dashboard owner berhasil diambil.', data);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/admin
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const data = await buildManagementDashboardData();
    return sendSuccess(res, 200, 'Data dashboard admin berhasil diambil.', data);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/tenant
 */
const getTenantDashboard = async (req, res, next) => {
  try {
    const tenant = await Tenant.findOne({ user: req.user._id })
      .populate('room', 'roomNumber roomType price floor areaSize status facilities photoUrl description')
      .populate('property', 'name address managerName managerContact facilities');

    const announcements = await Announcement.find({ targetRole: { $in: ['all', 'tenant'] } })
      .sort({ isPinned: -1, publishedAt: -1 })
      .limit(5)
      .lean();

    if (!tenant) {
      return sendSuccess(res, 200, 'Dashboard penghuni berhasil diambil.', {
        tenant: null,
        currentBill: null,
        unpaidBills: [],
        recentPayments: [],
        recentComplaints: [],
        announcements,
      });
    }

    const currentMonth = getCurrentMonthKey();
    const [payments, complaints] = await Promise.all([
      Payment.find({ tenant: tenant._id })
        .populate('room', 'roomNumber')
        .sort({ billingMonth: -1, createdAt: -1 })
        .lean(),
      Complaint.find({ tenant: tenant._id })
        .populate('room', 'roomNumber')
        .sort({ reportDate: -1 })
        .limit(5)
        .lean(),
    ]);

    const currentBill = payments.find((p) => p.billingMonth === currentMonth) || payments[0] || null;
    const unpaidBills = payments.filter((p) =>
      ['Belum dibayar', 'Terlambat', 'Ditolak'].includes(p.status)
    );

    return sendSuccess(res, 200, 'Dashboard penghuni berhasil diambil.', {
      tenant,
      currentBill,
      unpaidBills,
      recentPayments: payments.slice(0, 5),
      recentComplaints: complaints,
      announcements,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOwnerDashboard,
  getAdminDashboard,
  getTenantDashboard,
};

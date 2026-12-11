const Expense = require('../models/Expense');
const Property = require('../models/Property');
const Payment = require('../models/Payment');
const { AppError, sendSuccess } = require('../utils/response');

/**
 * GET /api/expenses
 * Supports period filtering (?month=YYYY-MM) and category filtering.
 */
const getExpenses = async (req, res, next) => {
  try {
    const { category = 'all', month = '', property = 'all', search = '' } = req.query;
    const filter = {};
    const incomeFilter = { status: 'Lunas' };

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (property && property !== 'all') {
      filter.property = property;
      incomeFilter.property = property;
    }

    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [year, mon] = month.split('-').map(Number);
      const start = new Date(year, mon - 1, 1);
      const end = new Date(year, mon, 1);
      filter.date = { $gte: start, $lt: end };
      incomeFilter.billingMonth = month;
    }

    if (search && String(search).trim() !== '') {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const [expenses, paidPayments] = await Promise.all([
      Expense.find(filter)
        .populate('property', 'name')
        .populate('recordedBy', 'name role')
        .sort({ date: -1, createdAt: -1 })
        .lean(),
      Payment.find(incomeFilter).select('amount billingMonth paidAt').lean(),
    ]);

    const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalIncome = paidPayments.reduce((sum, item) => sum + item.amount, 0);

    return sendSuccess(res, 200, 'Data keuangan dan pengeluaran berhasil diambil.', expenses, {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/expenses
 */
const createExpense = async (req, res, next) => {
  try {
    const { property, title, category, amount, date, description = '' } = req.body;

    if (!property || !title || !category || amount === undefined) {
      return next(new AppError('Properti, judul, kategori, dan nominal pengeluaran wajib diisi.', 400));
    }

    const propExists = await Property.findById(property);
    if (!propExists) {
      return next(new AppError('Properti tidak ditemukan.', 404));
    }

    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return next(new AppError('Nominal pengeluaran harus lebih dari 0.', 400));
    }

    const expense = await Expense.create({
      property,
      title: String(title).trim(),
      category,
      amount: numericAmount,
      date: date ? new Date(date) : new Date(),
      description: String(description).trim(),
      recordedBy: req.user._id,
    });

    const populated = await Expense.findById(expense._id)
      .populate('property', 'name')
      .populate('recordedBy', 'name role');

    return sendSuccess(res, 201, 'Pengeluaran berhasil dicatat.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/expenses/:id
 */
const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return next(new AppError('Data pengeluaran tidak ditemukan.', 404));
    }

    const { property, title, category, amount, date, description } = req.body;
    if (property !== undefined) expense.property = property;
    if (title !== undefined) expense.title = String(title).trim();
    if (category !== undefined) expense.category = category;
    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        return next(new AppError('Nominal pengeluaran harus lebih dari 0.', 400));
      }
      expense.amount = numericAmount;
    }
    if (date !== undefined) expense.date = new Date(date);
    if (description !== undefined) expense.description = String(description).trim();

    await expense.save();
    const populated = await Expense.findById(expense._id)
      .populate('property', 'name')
      .populate('recordedBy', 'name role');

    return sendSuccess(res, 200, 'Data pengeluaran berhasil diperbarui.', populated);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/expenses/:id
 */
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return next(new AppError('Data pengeluaran tidak ditemukan.', 404));
    }

    await Expense.findByIdAndDelete(req.params.id);
    return sendSuccess(res, 200, 'Data pengeluaran berhasil dihapus.', null);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};

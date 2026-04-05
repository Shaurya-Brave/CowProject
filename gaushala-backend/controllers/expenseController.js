const Expense = require('../models/Expense');

/**
 * POST /api/expenses — admin only
 */
exports.createExpense = async (req, res, next) => {
  try {
    const { type, amount, date, notes } = req.body;
    if (!type || amount == null) {
      return res.status(400).json({
        success: false,
        message: 'type and amount are required.',
      });
    }

    const expense = await Expense.create({
      type,
      amount,
      date: date || new Date(),
      notes,
    });

    res.status(201).json({ success: true, message: 'Expense created.', data: expense });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/expenses — list all (admin & viewer)
 */
exports.getExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (err) {
    next(err);
  }
};

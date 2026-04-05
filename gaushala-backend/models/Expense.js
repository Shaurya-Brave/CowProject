const mongoose = require('mongoose');

/**
 * Gaushala expense entry (feed, vet, maintenance, etc.).
 */
const expenseSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Expense type is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: 0,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);

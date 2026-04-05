const express = require('express');
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', authMiddleware, requireRole('admin'), expenseController.createExpense);
router.get('/', authMiddleware, expenseController.getExpenses);

module.exports = router;

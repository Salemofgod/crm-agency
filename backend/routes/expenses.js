const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { hasRole } = require('../middleware/roleMiddleware');
const { getExpenses, createExpense, deleteExpense } = require('../controllers/expenseController');

router.use(protect);
router.use(hasRole('accountant'));

router.get('/', getExpenses);
router.post('/', createExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
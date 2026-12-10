const { Expense } = require('../models');

const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAll({ order: [['date', 'DESC']] });
    res.json(expenses);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const createExpense = async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    if (!title || !amount) return res.status(400).json({ message: 'Title and amount required.' });
    const expense = await Expense.create({ title, amount, category, date, notes, created_by: req.user.id });
    res.status(201).json(expense);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByPk(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Not found.' });
    await expense.destroy();
    res.json({ message: 'Deleted.' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = { getExpenses, createExpense, deleteExpense };
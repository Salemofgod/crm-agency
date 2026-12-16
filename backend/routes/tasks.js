const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getAllTasks, getTaskById, createTask, updateTask, deleteTask } = require('../controllers/taskController');

router.use(protect);

router.get('/',       getAllTasks);

// Clôturer l'étape en cours du projet lié à une vente
router.post('/close-step', async (req, res) => {
  try {
    const { sequelize } = require('../config/database');
    const { sale_id } = req.body;
    const role = req.user?.role;

    if (!sale_id) return res.status(400).json({ message: 'sale_id is required' });

    const saleArr = await sequelize.query(
      'SELECT * FROM sales WHERE id = :saleId',
      { replacements: { saleId: sale_id }, type: sequelize.QueryTypes.SELECT }
    );
    const sale = Array.isArray(saleArr) ? saleArr[0] : saleArr;
    if (!sale) return res.status(404).json({ message: 'Sale not found' });

    const currentStep = sale.current_step || 1;

    // Droits : étape 6 => admin ou dg ; étapes 1 à 5 => admin, manager, commercial, dg
    if (currentStep === 6) {
      if (!['admin', 'dg'].includes(role)) {
        return res.status(403).json({ message: 'Only Admin or DG can close step 6' });
      }
    } else if (!['admin', 'manager', 'commercial', 'dg'].includes(role)) {
      return res.status(403).json({ message: 'Not allowed to close this step' });
    }

    if (currentStep > 6) return res.status(400).json({ message: 'Project already finished' });

    // 1. Toutes les tâches de l'étape courante passent en 'done'
    await sequelize.query(
      `UPDATE tasks SET status = 'done' WHERE sale_id = :saleId AND project_step = :step`,
      { replacements: { saleId: sale_id, step: currentStep } }
    );

    // 2. Avancer current_step
    if (currentStep === 6) {
      await sequelize.query(
        `UPDATE sales SET current_step = 6, status = 'won' WHERE id = :saleId`,
        { replacements: { saleId: sale_id } }
      );
    } else {
      await sequelize.query(
        `UPDATE sales SET current_step = :nextStep WHERE id = :saleId`,
        { replacements: { nextStep: currentStep + 1, saleId: sale_id } }
      );
    }

    const updatedArr = await sequelize.query(
      'SELECT * FROM sales WHERE id = :saleId',
      { replacements: { saleId: sale_id }, type: sequelize.QueryTypes.SELECT }
    );
    res.json(Array.isArray(updatedArr) ? updatedArr[0] : updatedArr);
  } catch (err) {
    console.error('close-step error:', err);
    res.status(500).json({ message: 'Failed to close step', error: err.message });
  }
});

router.get('/:id',    getTaskById);
router.post('/',      createTask);
router.put('/:id',    updateTask);
router.delete('/:id', adminOnly, deleteTask);

module.exports = router;
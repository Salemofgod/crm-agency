const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getAllTasks, getTaskById, createTask, updateTask, deleteTask } = require('../controllers/taskController');

router.use(protect);

router.get('/',       getAllTasks);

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

    if (sale.status === 'lost' || sale.status === 'cancelled') {
      return res.status(400).json({ message: 'Project is cancelled or lost' });
    }

    const currentStep = sale.current_step || 1;

    // Droits pour la clôture
    if (currentStep === 6) {
      if (!['admin', 'dg'].includes(role)) {
        return res.status(403).json({ message: 'Only Admin or DG can close step 6' });
      }
    } else if (!['admin', 'manager', 'commercial', 'dg'].includes(role)) {
      return res.status(403).json({ message: 'Not allowed to close this step' });
    }

    // Vérifier les tâches de l'étape courante
    const totalArr = await sequelize.query(
      `SELECT COUNT(*)::int AS count FROM tasks WHERE sale_id = :saleId AND project_step = :step`,
      { replacements: { saleId: sale_id, step: currentStep }, type: sequelize.QueryTypes.SELECT }
    );
    const total = Array.isArray(totalArr) ? totalArr[0].count : totalArr.count;

    const remainingArr = await sequelize.query(
      `SELECT COUNT(*)::int AS count FROM tasks
       WHERE sale_id = :saleId AND project_step = :step AND status <> 'done'`,
      { replacements: { saleId: sale_id, step: currentStep }, type: sequelize.QueryTypes.SELECT }
    );
    const remaining = Array.isArray(remainingArr) ? remainingArr[0].count : remainingArr.count;

    if (total > 0 && remaining > 0) {
      return res.status(400).json({
        message: `Cannot close step ${currentStep}: ${remaining} task(s) not done yet`
      });
    }

    // Marquer les tâches de l'étape courante comme done (au cas où)
    await sequelize.query(
      `UPDATE tasks SET status = 'done' WHERE sale_id = :saleId AND project_step = :step AND status <> 'done'`,
      { replacements: { saleId: sale_id, step: currentStep } }
    );

    // Avancer current_step (1 à 5). À l'étape 6, on reste à 6 (projet terminé).
    if (currentStep < 6) {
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
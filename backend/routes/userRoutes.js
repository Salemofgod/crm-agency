const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const { protect } = require('../middleware/auth');
const { hasRole } = require('../middleware/roleMiddleware');
const {
  getUsers, getUser, updateUserCtrl, deleteUserCtrl,
  getTeams, createTeamCtrl, deleteTeamCtrl,
} = require('../controllers/userController');
const { sequelize } = require('../config/database');
const { User } = require('../models');

// =========================================================================
// 1. ROUTE PUBLIQUE (protégée par token, mais accessible à tous)
//    DOIT ÊTRE EN PREMIER
// =========================================================================
router.get('/assignable', protect, async (req, res) => {
  try {
    const users = await User.findAll({
      where: { role: ['commercial', 'manager', 'admin'] },
      attributes: ['id', 'name', 'role']
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch assignable users.', error: error.message });
  }
});

// =========================================================================
// 2. MIDDLEWARE ADMIN UNIQUEMENT (pour toutes les routes suivantes)
// =========================================================================
router.use(protect);
router.use(hasRole('admin'));

// =========================================================================
// 3. ROUTES PROTÉGÉES ADMIN
// =========================================================================
router.get('/teams/all',    getTeams);
router.post('/teams',       createTeamCtrl);
router.delete('/teams/:id', deleteTeamCtrl);

router.get('/',         getUsers);
router.get('/:id',      getUser);
router.put('/:id',      updateUserCtrl);
router.delete('/:id',   deleteUserCtrl);

router.post('/create', async (req, res) => {
  try {
    const {
      name, email, password, role, team_id, client_id,
      status, start_date, end_date,
    } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required.' });

    const validRoles = ['admin', 'manager', 'commercial', 'viewer', 'dg', 'client'];
    if (!validRoles.includes(role))
      return res.status(400).json({ message: 'Invalid role. Use: ' + validRoles.join(', ') });

    let finalStatus = null;
    let finalStart  = null;
    let finalEnd    = null;

    if (role === 'viewer') {
      if (!start_date || !end_date) {
        return res.status(400).json({
          message: 'An intern (viewer) must have a start date and an end date.',
        });
      }

      const start = new Date(start_date);
      const end   = new Date(end_date);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({ message: 'Invalid dates.' });
      }
      if (end < start) {
        return res.status(400).json({
          message: 'The end date must be after the start date.',
        });
      }

      const diffMonths =
        (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth()) +
        (end.getDate() >= start.getDate() ? 0 : 1);

      if (diffMonths > 6) {
        return res.status(400).json({
          message: 'The internship duration cannot exceed 6 months.',
        });
      }

      finalStatus = 'Internship';
      finalStart  = start_date;
      finalEnd    = end_date;
    } else {
      finalStatus = status || null;
      finalStart  = null;
      finalEnd    = null;
    }

    const hashed = await bcrypt.hash(password, 10);

    await sequelize.query(`
      INSERT INTO users (name, email, password, role, team_id, status, start_date, end_date, client_id)
      VALUES (:name, :email, :hashed, :role, :team_id, :status, :start_date, :end_date, :client_id)
    `, {
      replacements: {
        name,
        email,
        hashed,
        role: role || 'commercial',
        team_id: team_id || null,
        status: finalStatus,
        start_date: finalStart,
        end_date: finalEnd,
        client_id: client_id || null,
      },
    });

    res.status(201).json({ message: 'User created successfully.' });
  } catch (err) {
    if (err.message.includes('unique'))
      return res.status(400).json({ message: 'Email already exists.' });
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
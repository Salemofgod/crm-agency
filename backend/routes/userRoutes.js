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

router.use(protect);
router.use(hasRole('admin'));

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
      name, email, password, role, team_id,
      status, start_date, end_date,
    } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email and password are required.' });

    const validRoles = ['admin', 'manager', 'commercial', 'viewer', 'dg'];
    if (!validRoles.includes(role))
      return res.status(400).json({ message: 'Invalid role. Use: ' + validRoles.join(', ') });

    // ✅ Règle métier : viewer = stagiaire → statut "Stage" forcé,
    //    dates obligatoires, date fin >= date début, durée max 6 mois.
    let finalStatus = null;
    let finalStart  = null;
    let finalEnd    = null;

    if (role === 'viewer') {
      if (!start_date || !end_date) {
        return res.status(400).json({
          message: 'Un stagiaire (viewer) doit avoir une date de début et une date de fin.',
        });
      }

      const start = new Date(start_date);
      const end   = new Date(end_date);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return res.status(400).json({ message: 'Dates invalides.' });
      }
      if (end < start) {
        return res.status(400).json({
          message: 'La date de fin doit être après la date de début.',
        });
      }

      // Calcul de la différence en mois (arrondi au mois supérieur pour être strict)
      const diffMonths =
        (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth()) +
        (end.getDate() >= start.getDate() ? 0 : 1);

      if (diffMonths > 6) {
        return res.status(400).json({
          message: 'La durée du stage ne peut pas dépasser 6 mois.',
        });
      }

      finalStatus = 'Stage';
      finalStart  = start_date;
      finalEnd    = end_date;
    } else {
      // Employé / Manager / Admin / DG : pas de statut stage ni de dates de stage
      finalStatus = status || null;
      finalStart  = null;
      finalEnd    = null;
    }

    const hashed = await bcrypt.hash(password, 10);

    await sequelize.query(`
      INSERT INTO users (name, email, password, role, team_id, status, start_date, end_date)
      VALUES (:name, :email, :hashed, :role, :team_id, :status, :start_date, :end_date)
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
const { getAllUsers, getUserById, updateUser, deleteUser, getAllTeams, createTeam, deleteTeam } = require('../models/userModel');

const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await getUserById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateUserCtrl = async (req, res) => {
  try {
    const { name, email, role, team_id, start_date, end_date } = req.body;
    
    if (!name || !email || !role) {
      return res.status(400).json({ message: 'Name, email and role are required.' });
    }

    let finalStatus = null;
    let finalStart = null;
    let finalEnd = null;

    // Validation pour les stagiaires (viewer)
    if (role === 'viewer') {
      if (!start_date || !end_date) {
        return res.status(400).json({ message: 'Les dates de début et de fin sont obligatoires pour un stagiaire.' });
      }
      
      const start = new Date(start_date);
      const end = new Date(end_date);
      
      if (end < start) {
        return res.status(400).json({ message: 'La date de fin doit être après la date de début.' });
      }
      
      const diffMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
      if (diffMonths > 6) {
        return res.status(400).json({ message: 'La durée du stage ne peut pas dépasser 6 mois.' });
      }
      
      finalStatus = 'Stage';
      finalStart = start_date;
      finalEnd = end_date;
    }

    // On passe les dates au modèle
    const updated = await updateUser(req.params.id, { 
      name, email, role, team_id, 
      status: finalStatus, 
      start_date: finalStart, 
      end_date: finalEnd 
    });
    
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteUserCtrl = async (req, res) => {
  try {
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    await deleteUser(req.params.id);
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTeams = async (req, res) => {
  try {
    const teams = await getAllTeams();
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createTeamCtrl = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Team name is required.' });
    const team = await createTeam(name);
    res.status(201).json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteTeamCtrl = async (req, res) => {
  try {
    await deleteTeam(req.params.id);
    res.json({ message: 'Team deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getUsers, getUser, updateUserCtrl, deleteUserCtrl, getTeams, createTeamCtrl, deleteTeamCtrl };
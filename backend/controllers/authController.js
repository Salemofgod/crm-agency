const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sequelize } = require('../config/database');

// 1. On ajoute "client_id" dans le token JWT
const generateToken = (user) =>
  jwt.sign(
    { 
      id: user.id, 
      role: user.role, 
      name: user.name, 
      team_id: user.team_id, 
      client_id: user.client_id // <-- AJOUTÉ ICI
    }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // 2. On ajoute "client_id" dans la requête SQL
    const users = await sequelize.query(
      'SELECT id, name, email, role, password, team_id, client_id FROM users WHERE email = :email LIMIT 1', // <-- AJOUTÉ ICI
      { replacements: { email }, type: sequelize.QueryTypes.SELECT }
    );

    const user = users[0];

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      token: generateToken(user), // On passe l'objet user entier
      user: {
        id:        user.id,
        name:      user.name,
        email:     user.email,
        role:      user.role,
        team_id:   user.team_id,
        client_id: user.client_id, // <-- AJOUTÉ ICI
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error: error.message });
  }
};

const getMe = async (req, res) => {
  res.json({
    id:        req.user.id,
    name:      req.user.name,
    email:     req.user.email,
    role:      req.user.role,
    team_id:   req.user.team_id,
    client_id: req.user.client_id, // <-- AJOUTÉ ICI
  });
};

module.exports = { login, getMe };
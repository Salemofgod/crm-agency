const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/database');

const authRoutes   = require('./routes/auth');
const clientRoutes = require('./routes/clients');
const saleRoutes   = require('./routes/sales');
const taskRoutes   = require('./routes/tasks');
const userRoutes   = require('./routes/userRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// Configuration CORS corrigée pour accepter Vercel et le local
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://crm-agency-rho.vercel.app'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth',        authRoutes);
app.use('/api/clients',     clientRoutes);
app.use('/api/sales',       saleRoutes);
app.use('/api/tasks',       taskRoutes);
app.use('/api/admin/users', userRoutes);

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CRM API is running.' });
});

// Gestion des erreurs 404 et 500
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error.', error: err.message });
});

// Démarrage du serveur avec migration automatique
const start = async () => {
  try {
    await connectDB();
    
    // 1. Lancer la migration pour créer les tables sur Render
    console.log("Running database migrations...");
    require('./db/migrate'); 
    
    // 2. (Optionnel) Décommenter pour lancer le seed automatiquement
    // console.log("Running database seed...");
    // require('./db/seed');

    app.listen(PORT, () => {
      console.log('Server running on http://localhost:' + PORT);
    });
  } catch (error) {
    console.error("Erreur au démarrage:", error);
  }
};

start();
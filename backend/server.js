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

// Configuration CORS
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://crm-agency-rho.vercel.app',
    /\.vercel\.app$/ // Autorise toutes les URLs se terminant par .vercel.app (preview et prod)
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

// Démarrage du serveur
const start = async () => {
  try {
    await connectDB();
    
    // ATTENTION : Les migrations sont désactivées car la base est déjà à jour.
    // console.log("Running database migrations...");
    // require('./db/migrate'); 

    app.listen(PORT, () => {
      console.log('Server running on http://localhost:' + PORT);
    });
  } catch (error) {
    console.error("Erreur au démarrage:", error);
  }
};

start();
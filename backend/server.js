const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/database');

const authRoutes   = require('./routes/auth');
const clientRoutes = require('./routes/clients');
const saleRoutes   = require('./routes/sales');
const taskRoutes   = require('./routes/tasks');
const userRoutes   = require('./routes/userRoutes');
const screenshotRoutes = require('./routes/screenshots');
const commentRoutes    = require('./routes/comments');
const expenseRoutes    = require('./routes/expenses');
const contractsRoutes  = require('./routes/contracts');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://crm-agency-rho.vercel.app',
    /\.vercel\.app$/
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth',        authRoutes);
app.use('/api/clients',     clientRoutes);
app.use('/api/sales',       saleRoutes);
app.use('/api/tasks',       taskRoutes);
app.use('/api/admin/users', userRoutes);
app.use('/api/screenshots', screenshotRoutes);
app.use('/api/comments',    commentRoutes);
app.use('/api/expenses',    expenseRoutes);
app.use('/api/contracts',   contractsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'CRM API is running.' });
});

app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error.', error: err.message });
});

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log('Server running on http://localhost:' + PORT);
    });
  } catch (error) {
    console.error("Erreur au démarrage:", error);
  }
};

start();
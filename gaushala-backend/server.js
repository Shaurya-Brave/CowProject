/**
 * Gaushala API — Express entry point.
 * Loads env, connects MongoDB, mounts routes, central error handling.
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const userRoutes = require('./routes/userRoutes');
const cowRoutes = require('./routes/cowRoutes');
const healthRoutes = require('./routes/healthRoutes');
const feedingRoutes = require('./routes/feedingRoutes');
const expenseRoutes = require('./routes/expenseRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Root — all real routes live under /api/...
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'Gaushala API',
    message: 'Use paths under /api. This URL has no resource.',
    try: `${req.protocol}://${req.get('host')}/api/health-check`,
    docs: {
      auth: 'POST /api/users/register, POST /api/users/login',
      cows: 'GET/POST /api/cows, GET/PUT/DELETE /api/cows/:id (auth; writes admin only)',
      health: 'POST /api/health, GET /api/health/:cowId',
      feeding: 'POST /api/feeding, GET /api/feeding/:cowId',
      expenses: 'POST /api/expenses, GET /api/expenses',
    },
  });
});

// Health check (no auth)
app.get('/api/health-check', (req, res) => {
  res.json({ success: true, message: 'Gaushala API is running.' });
});

app.use('/api/users', userRoutes);
app.use('/api/cows', cowRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/feeding', feedingRoutes);
app.use('/api/expenses', expenseRoutes);

// 404 for unknown API paths
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

/**
 * Central error handler: Mongoose validation, cast, duplicate key, etc.
 */
app.use((err, req, res, _next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validation error', errors: messages });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid ID format.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate field value.' });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

const start = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('FATAL: JWT_SECRET must be set in .env');
    process.exit(1);
  }
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
};

start();

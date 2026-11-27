/**
 * Server Entrypoint (server.js)
 * Production-ready Express application for Hotel & Tourism Management System
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');
const seed = require('./database/seed');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend assets from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Auto-create and seed database on first run if empty or missing
function ensureDatabaseReady() {
  try {
    const tableExists = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
    if (!tableExists) {
      console.log('Database tables missing. Executing schema...');
      if (typeof db.initializeDatabase === 'function') {
        db.initializeDatabase();
      }
    }
    const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    if (userCount === 0) {
      console.log('Detected uninitialized database. Running initial seed...');
      seed();
    }
  } catch (err) {
    console.log('Detected uninitialized database schema. Creating tables and running seed...', err.message);
    if (typeof db.initializeDatabase === 'function') {
      db.initializeDatabase();
    }
    seed();
  }
}
ensureDatabaseReady();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    system: 'Hotel & Tourism Management System',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/hotels', require('./routes/hotels'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/tours', require('./routes/tours'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/promo-codes', require('./routes/promo'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/admin', require('./routes/admin'));

// Clean HTML page routing for direct browser URLs
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/voucher', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'voucher.html'));
});

// 404 handler for API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error occurred.'
  });
});

const HOST = process.env.HOST || '0.0.0.0';

// Start listening
if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🏨 Hotel & Tourism Management System is running!`);
    console.log(`📍 Web Application: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
    console.log(`📍 Health Check:     http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}/api/health`);
    console.log(`====================================================`);
  });
}

module.exports = app;

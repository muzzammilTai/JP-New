import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fileUpload from 'express-fileupload';
import fs from 'fs';
import crypto from 'crypto';

// Import routes
import { connectToDB } from './src/config/db.js';
import authRoutes from './src/routes/user.js';
import accommodationRoutes from './src/routes/accommodation.js';
import categoryRoutes from './src/routes/category.js';
import bookingRoutes from './src/routes/booking.js';
import settingsRoutes from './src/routes/settings.js';
import pagesRoutes from './src/routes/pages.js';
import blogRoutes from './src/routes/blog.js';
import mediaRoutes from './src/routes/media.js';
import reviewRoutes from './src/routes/review.js';
import questionRoutes from './src/routes/question.js';
import codeRoutes from './src/routes/code.js';
import dashboardRoutes from './src/routes/dashboard.js';

// ES Module __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables (try server/.env, then repo root .env, then default)
const envPaths = [path.join(__dirname, '.env'), path.join(__dirname, '..', '.env')];
for (const p of envPaths) {
  dotenv.config({ path: p });
}
dotenv.config();

// Basic environment safety defaults
const isProduction = (process.env.NODE_ENV || '').toLowerCase() === 'production';
if (!process.env.PORT) process.env.PORT = '3000';
if (!process.env.JWT_SECRET) {
  if (isProduction) {
    console.error('❌ JWT_SECRET is required in production');
    process.exit(1);
  } else {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
    console.warn('⚠️ Using ephemeral JWT secret for development. Set JWT_SECRET in .env');
  }
}

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// CORS (place BEFORE body parsers to ensure headers on body parser errors)
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:5000,http://localhost:5001,http://localhost:5002')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow non-browser clients
    const isAllowed = allowedOrigins.includes(origin);
    return callback(isAllowed ? null : new Error('Not allowed by CORS'), isAllowed);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"],
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
// Express 5 with path-to-regexp v6+ no longer accepts bare '*'
// Use a regex to match all paths for OPTIONS preflight instead
app.options(/.*/, cors(corsOptions));
// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));

// File upload configuration
// Ensure temp directory exists
try {
  const tmpDir = path.join(__dirname, 'tmp');
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
} catch (e) {
  console.warn('Could not ensure tmp directory:', e?.message);
}
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: './tmp/',
  limits: { fileSize: 1000 * 1024 * 1024 },
}));

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Farmstay Booking API',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/accommodation', accommodationRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/pages', pagesRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/code', codeRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
// app.use('*', (req, res) => {
//   res.status(404).json({ error: 'Route not found' });
// });

// Start server
const startServer = async () => {
  try {
    await connectToDB();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
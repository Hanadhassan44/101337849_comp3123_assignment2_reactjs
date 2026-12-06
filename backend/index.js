
require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const connectDatabase = require('./src/database/connection');
const logger = require('./src/shared/logger');

const trackRequests = require('./src/middleware/trackRequests');
const errorHandler = require('./src/middleware/errorHandler');

const authRoutes = require('./src/features/auth/auth.routes');
const employeeRoutes = require('./src/features/employees/employee.routes');

const app = express();
const port = Number(process.env.PORT) || 5000;

const corsOrigin =
  process.env.CORS_ORIGIN || 'http://localhost:3000';

const uploadsDirectory = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadsDirectory, { recursive: true });

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(trackRequests);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({
  extended: false,
  limit: '10kb'
}));

// Allow the React frontend to display uploaded images.
app.use(
  '/uploads',
  helmet.crossOriginResourcePolicy({
    policy: 'cross-origin'
  }),
  express.static(uploadsDirectory, {
    index: false,
    dotfiles: 'deny'
  })
);

// General API rate limiting.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'API request limit exceeded'
  }
});

app.use('/api', apiLimiter);

// API routes.
app.use('/api/v1/user', authRoutes);
app.use('/api/v1/emp', employeeRoutes);

// Health check.
app.get('/health', (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'unhealthy',
    service: 'employee-management-api',
    timestamp: new Date().toISOString(),
    database: databaseConnected
      ? 'connected'
      : 'disconnected'
  });
});

// Unknown endpoints.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested endpoint does not exist'
  });
});

// Centralized error handling.
app.use(errorHandler);

async function startApplication() {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }

    await connectDatabase();

    logger.info('MongoDB connection established');

    app.listen(port, () => {
      logger.info('HTTP server started', { port });
    });
} catch (error) {
  logger.error('Application startup failed', {
    error: error.message
  });

  process.exit(1);
}
}

startApplication();

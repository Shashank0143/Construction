const express = require('express');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

// Database
const { connectDB, disconnectDB } = require('./database/database');

// Routes
const {
  AuthRoutes,
  UserRoutes,
  ProjectRoutes,
  DepartmentRoutes,
  UnitRoutes,
  AttendanceRoutes,
  PayrollRoutes,
  LeaveRoutes,
  InventoryRoutes,
  MilestoneRoutes,
  SubcontractorRoutes,
  BOQRoutes,
  AdvancePaymentRoutes,
  UserDashboardRoutes
} = require('./routes');

// Middleware
const { errorHandler, notFound } = require('./middleware');

// Services
const { seedDatabase } = require('./services');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (development)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    next();
  });
}

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'NextConstruction API Server',
    version: '1.0.0',
    status: 'running'
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// API Routes (v1)
const API_PREFIX = '/api/v1';
const { AuthController } = require('./controller');

// Direct auth endpoints (POST /api/v1/login and POST /api/v1/signup)
app.post(`${API_PREFIX}/login`, AuthController.login);
app.post(`${API_PREFIX}/signup`, AuthController.signup);

// All auth routes under /auth (includes /auth/me, /auth/logout, etc.)
app.use(`${API_PREFIX}/auth`, AuthRoutes);
app.use(`${API_PREFIX}/user`, UserRoutes);
app.use(`${API_PREFIX}/project`, ProjectRoutes);
app.use(`${API_PREFIX}/department`, DepartmentRoutes);
app.use(`${API_PREFIX}`, UnitRoutes);
app.use(`${API_PREFIX}/attendance`, AttendanceRoutes);
app.use(`${API_PREFIX}/payroll`, PayrollRoutes);
app.use(`${API_PREFIX}/leave`, LeaveRoutes);
app.use(`${API_PREFIX}/inventory`, InventoryRoutes);
app.use(`${API_PREFIX}/milestone`, MilestoneRoutes);
app.use(`${API_PREFIX}/subcontractor`, SubcontractorRoutes);
app.use(`${API_PREFIX}/boq`, BOQRoutes);
app.use(`${API_PREFIX}/advance-payment`, AdvancePaymentRoutes);
app.use(`${API_PREFIX}/my`, UserDashboardRoutes);

// Create subcontractor route with project and department
app.post(`${API_PREFIX}/project/:projectId/department/:departmentId/subcontractor`,
  require('./middleware').authenticate,
  require('./controller').SubcontractorController.createSubcontractor
);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Seed database with initial data
    await seedDatabase();

    server.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`📡 API Base URL: http://localhost:${PORT}/api/v1`);
      console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    console.log('HTTP server closed');

    await disconnectDB();

    console.log('Shutdown complete');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

module.exports = { app, server };

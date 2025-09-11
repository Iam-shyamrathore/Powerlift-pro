const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// Import our MongoDB connection function
const connectDB = require('../config/db');

// TODO: We will create these route files in the next steps
const authRoutes = require('../routes/auth');
const liftRoutes = require('../routes/lifts');
const rankingRoutes = require('../routes/rankings');
// const uploadRoutes = require('./routes/uploads');

// Connect to the database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
app.set("trust proxy",1);
// --- Middleware Setup ---

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting for general API requests
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again later.'
});

// Stricter rate limiting for uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit each IP to 10 uploads per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many upload requests, please try again later.'
});

// Apply rate limiters
app.use('/api/', limiter);
// app.use('/api/uploads', uploadLimiter); // Will apply this when upload route is built

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.FRONTEND_URL, 'https://powerlift-pro.com'] // Example production URL
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Other standard middleware
app.use(compression()); // Compresses response bodies
app.use(morgan('dev')); // Logger for development
app.use(express.json({ limit: '10mb' })); // Body parser for JSON
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// --- Routes ---

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// TODO: API Routes will be enabled here
app.use('/api/auth', authRoutes);
app.use('/api/lifts', liftRoutes);
app.use('/api/rankings', rankingRoutes);
// app.use('/api/uploads', uploadRoutes);

// --- Error Handling ---

// 404 Not Found handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found' });
});

// General error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? null : err.message 
  });
});


// --- Server Start ---
app.listen(PORT, () => {
  console.log(`🚀 PowerLift Pro API running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;

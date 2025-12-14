const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const semesterRoutes = require('./routes/semester');
const adminRoutes = require('./routes/admin');

const app = express();

// Trust proxy for production deployment
app.set('trust proxy', 1);

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      'https://cgpa-calculator-aroj.vercel.app',
      'https://cgpa-calculator-aroj-git-main-babus-projects-6607f12a.vercel.app',
      'https://cgpa-calculator-aroj-21lssqi6w-babus-projects-6607f12a.vercel.app',
      'https://cgpa-calculator-aroj-dhgt57faj-babus-projects-6607f12a.vercel.app',
      'https://cgpa-calculator-aroj-iootewclr-babus-projects-6607f12a.vercel.app',
      'https://cgpa-calculator-aroj-cad6k4n36-babus-projects-6607f12a.vercel.app',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:3002',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'http://127.0.0.1:3002'
    ];

    // Check for Vercel deployment URLs with pattern matching
    const vercelPattern = /^https:\/\/cgpa-calculator-aroj-[a-z0-9]+-babus-projects-6607f12a\.vercel\.app$/;
    if (vercelPattern.test(origin)) {
      return callback(null, true);
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log('CORS blocked for origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/semester', semesterRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CGPA Calculator API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Use in-memory database for now (simulate MongoDB)
    console.log('Starting server with simulated database');
    
    let users = [
      {
        _id: '1',
        registerNumber: '2403921316921001',
        username: 'Student 1',
        email: 'student1@example.com',
        department: 'CSE',
        role: 'user',
        semesterData: [
          { 
            semester: 1, 
            gpa: 7.5, 
            grades: { 
              'HS2121': 'A', 
              'MA2122': 'B', 
              'PH2123': 'A',
              'CY2124': 'B+',
              'GE2125': 'A',
              'GE2126': 'A+',
              'GE2127': 'B'
            } 
          },
          { 
            semester: 2, 
            gpa: 6.8, 
            grades: { 
              'HS2221': 'B', 
              'EV2211': 'C', 
              'MA2222': 'A',
              'CY2223': 'B+',
              'GE2224': 'A-',
              'GE2225': 'B+',
              'GE2226': 'A'
            } 
          }
        ]
      },
      {
        _id: '2',
        registerNumber: '2403921316921002',
        username: 'Student 2',
        email: 'student2@example.com',
        department: 'CSE',
        role: 'user',
        semesterData: [
          { 
            semester: 1, 
            gpa: 8.2, 
            grades: { 
              'HS2121': 'A+', 
              'MA2122': 'A', 
              'PH2123': 'A+',
              'CY2124': 'A',
              'GE2125': 'A+',
              'GE2126': 'A+',
              'GE2127': 'A'
            } 
          },
          { 
            semester: 2, 
            gpa: 7.9, 
            grades: { 
              'HS2221': 'A', 
              'EV2211': 'A', 
              'MA2222': 'A+',
              'CY2223': 'A',
              'GE2224': 'A',
              'GE2225': 'A-',
              'GE2226': 'A+'
            } 
          }
        ]
      },
      {
        _id: '3',
        registerNumber: '2403921316921003',
        username: 'Student 3',
        email: 'student3@example.com',
        department: 'CSE',
        role: 'user',
        semesterData: [
          { 
            semester: 1, 
            gpa: 6.5, 
            grades: { 
              'HS2121': 'C', 
              'MA2122': 'B', 
              'PH2123': 'B',
              'CY2124': 'B-',
              'GE2125': 'B+',
              'GE2126': 'B',
              'GE2127': 'C+'
            } 
          },
          { 
            semester: 2, 
            gpa: 7.2, 
            grades: { 
              'HS2221': 'B', 
              'EV2211': 'B', 
              'MA2222': 'B+',
              'CY2223': 'B',
              'GE2224': 'B+',
              'GE2225': 'A-',
              'GE2226': 'B+'
            } 
          }
        ]
      }
    ];

    // Admin users endpoint for MongoDB export
    app.get('/api/admin/users', (req, res) => {
      console.log('Fetching all users for export...');
      res.json({
        success: true,
        count: users.length,
        users: users
      });
    });

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('MongoDB export endpoint ready: /api/admin/users');
      console.log(`Sample users loaded: ${users.length}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;

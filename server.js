require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

// Connect to Database
connectDB();

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Middleware
// helmet: Sets secure HTTP headers, disables CSP to allow CDN scripts
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

// cors: Allow cross-origin requests (open in dev, restricted to custom domain in production)
app.use(
  cors({
    origin: isProduction ? 'https://yourdomain.com' : '*'
  })
);

// Body Parsers with limits to prevent Denial of Service (DoS)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Serve static assets from public folder
app.use(express.static(path.join(__dirname, 'public')));

// Rate Limiters
// General limiter for contact router endpoint
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Specific limiter for contact form submissions (POST)
const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: {
    success: false,
    message: 'Too many contact form submissions from this IP. Please try again in an hour.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Apply rate limiters to routes
app.use('/api/contact', contactLimiter);
app.post('/api/contact', formLimiter); // Apply extra restrictive limit specifically on POST submit

// Routes
app.use('/api/contact', require('./routes/contact'));
app.use('/api/analytics', require('./routes/analytics'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Fallback: serves index.html for all non-API routes (Single Page Application fallback pattern)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: isProduction ? 'Something went wrong' : err.message
  });
});

// Start Server (Only listen if run directly, not when imported as Vercel serverless function)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
  });
}

module.exports = app;

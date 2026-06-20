const mongoose = require('mongoose');

/**
 * Establishes connection to MongoDB database
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio',
      { serverSelectionTimeoutMS: 5000 }
    );
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    if (process.env.NODE_ENV === 'production') {
      process.exit(1); // Exit process with failure in production
    } else {
      console.warn('Running in development mode: Server will continue running without MongoDB capabilities.');
    }
  }
};

module.exports = connectDB;

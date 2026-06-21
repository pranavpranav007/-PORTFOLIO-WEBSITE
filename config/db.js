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
    console.warn('Continuing execution: Mongoose will queue queries and attempt reconnection automatically.');
  }
};

module.exports = connectDB;

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/quizarena';
    console.log(`Attempting to connect to MongoDB: ${dbUri.replace(/:([^@]+)@/, ':****@')}`);
    
    const conn = await mongoose.connect(dbUri, {
      serverSelectionTimeoutMS: 5000, // Fail fast (5s) instead of hanging
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB Connection Failed: ${error.message}`);
    console.warn('\n===============================================================');
    console.warn('WARNING: Running in Local Demo Mode without a database.');
    console.warn('Authentication and data saving operations will not persist.');
    console.warn('Please set a valid MONGODB_URI in your server/.env file.');
    console.warn('===============================================================\n');
    return false;
  }
};

module.exports = connectDB;

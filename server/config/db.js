const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/tuition-finder');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    console.warn('⚠️ WARNING: MongoDB is not running. The server will start, but database requests will fail. Please start MongoDB locally or configure MONGO_URI in server/.env');
  }
};

module.exports = connectDB;

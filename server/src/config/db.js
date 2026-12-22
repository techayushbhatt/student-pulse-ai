const mongoose = require('mongoose');

let mongod = null;

const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGODB_URI;

    if (mongoURI && mongoURI.trim() !== '') {
      console.log('🔄 Connecting to MongoDB at:', mongoURI.replace(/:([^:@]{4})[^:@]*@/, ':****@'));
      const conn = await mongoose.connect(mongoURI);
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      return conn;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'MONGODB_URI environment variable is missing in production. Set your MongoDB Atlas URI in Render Environment Variables.'
      );
    }

    console.log('ℹ️ No MONGODB_URI supplied. Initializing in-memory MongoDB engine for zero-configuration testing...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`✅ In-Memory MongoDB Engine Active: ${conn.connection.host} (${uri})`);
      return conn;
    } catch (memErr) {
      console.warn('⚠️ In-memory MongoDB failed to initialize:', memErr.message);
      // Fallback to local default port
      const defaultUri = 'mongodb://127.0.0.1:27017/studentpulse_ai';
      console.log(`🔄 Attempting fallback connection to local MongoDB at: ${defaultUri}`);
      const conn = await mongoose.connect(defaultUri);
      console.log(`✅ Connected to local MongoDB: ${conn.connection.host}`);
      return conn;
    }
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
  } catch (err) {
    console.error('Error disconnecting MongoDB:', err);
  }
};

module.exports = { connectDB, disconnectDB };

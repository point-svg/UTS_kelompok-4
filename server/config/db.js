const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using MONGODB_URI from environment variables.
 * Fails loudly with a clear message if URI is missing or connection fails.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'your_mongodb_atlas_connection_string') {
    throw new Error(
      'MONGODB_URI belum dikonfigurasi di file .env. Salin .env.example menjadi .env dan isi connection string MongoDB Atlas Anda.'
    );
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[MongoDB] Terhubung ke host: ${conn.connection.host} (Database: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB ERROR] Gagal terhubung ke MongoDB Atlas: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;

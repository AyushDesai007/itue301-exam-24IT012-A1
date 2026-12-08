const tls = require('tls');
const mongoose = require('mongoose');

// Use TLS 1.2 max version to avoid OpenSSL TLS 1.3 alert 80 handshakes against Atlas on Node 22/Windows.
tls.DEFAULT_MAX_VERSION = 'TLSv1.2';

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');
}

module.exports = connectDB;

/**
 * MongoDB connection using Mongoose.
 * Set MONGODB_URI in .env to your Atlas connection string (mongodb+srv://...)
 * or any standard MongoDB URI.
 *
 * Windows / some routers: DNS returns "querySrv ECONNREFUSED" for Atlas SRV records.
 * For mongodb+srv URIs we temporarily prefer public DNS resolvers unless you opt out.
 */
const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    // Fix common Atlas SRV failures on Windows (broken ISP/router DNS).
    if (uri.startsWith('mongodb+srv://') && process.env.MONGODB_USE_SYSTEM_DNS !== 'true') {
      const custom = process.env.MONGODB_DNS_SERVERS;
      const servers = custom
        ? custom.split(',').map((s) => s.trim()).filter(Boolean)
        : ['8.8.8.8', '1.1.1.1'];
      dns.setServers(servers);
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    if (String(err.message).includes('querySrv')) {
      console.error(
        '\nTip: SRV DNS lookup failed. This app uses Google/Cloudflare DNS for mongodb+srv (see config/db.js).',
        'Or set MONGODB_DNS_SERVERS=8.8.8.8,1.1.1.1 in .env, or change Windows DNS to 8.8.8.8.\n'
      );
    }
    process.exit(1);
  }
};

module.exports = connectDB;

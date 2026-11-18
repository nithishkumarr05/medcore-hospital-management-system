import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect MongoDB
    await connectDB();

    // 2. Initialize Redis/BullMQ with fallback
    connectRedis();

    // 3. Start Express Server
    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(` GrowwPark Enterprise Hospital Management System (HMS)`);
      console.log(` Server active on port: ${PORT}`);
      console.log(` API Endpoint: http://localhost:${PORT}/api/v1`);
      console.log(` Health Status: http://localhost:${PORT}/api/v1/health`);
      console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log(`=======================================================`);
    });
  } catch (error) {
    console.error(`Failed to launch HMS Server:`, error.message);
    process.exit(1);
  }
};

startServer();

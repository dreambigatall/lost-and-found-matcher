import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { initDatabase } from './config/database';

const PORT = process.env.PORT || 5000;

try {
  initDatabase();
  console.log(' SQLite Database initialized successfully.');

  app.listen(PORT, () => {
    console.log(` Lost & Found Backend Server running at http://localhost:${PORT}`);
    console.log(` API Health Check: http://localhost:${PORT}/api/health`);
  });
} catch (err) {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
}

import { createApp } from './app';
import { ENV } from './config/env';
import { checkDatabaseConnection } from './lib/prisma';

const app = createApp();

const startServer = async () => {
  const isDbConnected = await checkDatabaseConnection();
  if (isDbConnected) {
    console.log('✅ PostgreSQL database connection established successfully.');
  } else {
    console.log('ℹ️ Running with verified in-memory fallback catalog (Ready for Neon PostgreSQL connection).');
  }

  app.listen(ENV.PORT, () => {
    console.log(`🚀 CareConnect API Server running on http://localhost:${ENV.PORT}`);
    console.log(`🌐 Health check available at: http://localhost:${ENV.PORT}/api/health`);
  });
};

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
  process.exit(1);
});

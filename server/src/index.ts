import { createApp } from './app';
import { ENV } from './config/env';
import { checkDatabaseConnection } from './lib/prisma';

const app = createApp();

const startServer = async () => {
  const isDbConnected = await checkDatabaseConnection();
  if (isDbConnected) {
    console.log('✅ PostgreSQL database connection established (Neon / Prisma).');
  } else {
    console.warn('⚠️ PostgreSQL database unreachable from this network; running with official read-only catalog fallback.');
  }

  app.listen(ENV.PORT, () => {
    console.log(`🚀 CareConnect API Server v2.0 running on http://localhost:${ENV.PORT}`);
    console.log(`🌐 Health check: http://localhost:${ENV.PORT}/api/health`);
  });
};

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
  process.exit(1);
});

import { env, validateEnv } from './config/env.js';
import { disconnectDB } from './config/db.js';
import { createApp } from './app.js';

async function startServer() {
  validateEnv();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[API] MedEx prototype backend listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
    console.log(
      '[STORE] Using temporary in-memory storage (resets on server restart; MongoDB models preserved for future integration)'
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n[API] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[API] Failed to start server:', err.message);
  process.exit(1);
});

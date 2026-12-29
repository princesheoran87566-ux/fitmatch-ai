import { env } from './config/env';
import { initRedis } from './config/redis';
import { prisma } from './config/prisma';
import { createApp } from './app';

async function bootstrap() {
  initRedis();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[FitMatch AI] API running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    console.log('[FitMatch AI] Shutting down gracefully...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[FitMatch AI] Failed to start server:', err);
  process.exit(1);
});

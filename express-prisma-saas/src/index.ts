import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectRedis, disconnectRedis } from './utils/redis';
import { disconnectPrisma } from './utils/prisma';
import logger from './utils/logger';
import { startTokenCleanupJob } from './jobs/tokenCleanupJob';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectRedis();

    // Start token cleanup job
    const cleanupInterval = startTokenCleanupJob();

    const server = app.listen(PORT, () => {
      logger.info(`🚀 Server: http://localhost:${PORT}`);
      logger.info(`📚 Docs: http://localhost:${PORT}/api-docs`);
      logger.info(`❤️  Health: http://localhost:${PORT}/health`);
      logger.info(`📊 Metrics: http://localhost:${PORT}/metrics`);
    });

    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received`);

      // Clear cleanup job
      clearInterval(cleanupInterval);

      server.close(async () => {
        try {
          await Promise.all([disconnectPrisma(), disconnectRedis()]);
          logger.info('✅ All connections closed');
        } catch (error) {
          logger.error('Error during shutdown:', error);
        }
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('❌ Forced shutdown');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    logger.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();

export default app;

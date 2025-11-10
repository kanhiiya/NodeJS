import { tokenBlacklist } from '../utils/tokenBlacklist';
import logger from '../utils/logger';

export const startTokenCleanupJob = () => {
  // Run cleanup every 1 hour
  const interval = setInterval(async () => {
    try {
      await tokenBlacklist.cleanup();
    } catch (error) {
      logger.error('Token cleanup job failed:', error);
    }
  }, 60 * 60 * 1000); // 1 hour

  // Cleanup on startup
  tokenBlacklist.cleanup().catch((error) => {
    logger.error('Initial token cleanup failed:', error);
  });

  return interval;
};

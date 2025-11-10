import { prisma } from './prisma';
import logger from './logger';

export class TokenBlacklist {
  async add(token: string, userId: string, expiresAt: Date) {
    try {
      await prisma.tokenBlacklist.create({
        data: {
          token,
          userId,
          expiresAt,
        },
      });
      logger.info('Token blacklisted', { userId });
    } catch (error) {
      logger.error('Failed to blacklist token', { error });
    }
  }

  async isBlacklisted(token: string): Promise<boolean> {
    try {
      const entry = await prisma.tokenBlacklist.findUnique({
        where: { token },
      });
      return !!entry;
    } catch (error) {
      logger.error('Failed to check blacklist', { error });
      return false;
    }
  }

  async cleanup() {
    try {
      await prisma.tokenBlacklist.deleteMany({
        where: {
          expiresAt: {
            lt: new Date(),
          },
        },
      });
      logger.info('Cleaned up expired tokens from blacklist');
    } catch (error) {
      logger.error('Failed to cleanup blacklist', { error });
    }
  }
}

export const tokenBlacklist = new TokenBlacklist();

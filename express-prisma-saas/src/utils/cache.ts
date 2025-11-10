import { getRedis } from './redis';
import logger from './logger';

export class CacheService {
  private redis = getRedis();
  private defaultTTL = 3600; // 1 hour

  async get(key: string): Promise<any> {
    try {
      const data = await this.redis.get(key);
      if (data) {
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      logger.error('Cache get error', { error, key });
      return null;
    }
  }

  async set(key: string, value: any, ttl: number = this.defaultTTL) {
    try {
      await this.redis.setEx(key, ttl, JSON.stringify(value));
    } catch (error) {
      logger.error('Cache set error', { error, key });
    }
  }

  async del(key: string) {
    try {
      await this.redis.del(key);
    } catch (error) {
      logger.error('Cache del error', { error, key });
    }
  }

  async invalidatePattern(pattern: string) {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(keys);
      }
    } catch (error) {
      logger.error('Cache invalidate error', { error, pattern });
    }
  }

  generateKey(...parts: string[]): string {
    return parts.filter(p => p !== undefined && p !== null).join(':');
  }
}

export const cacheService = new CacheService();

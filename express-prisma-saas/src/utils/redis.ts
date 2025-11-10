import { createClient } from 'redis';
import logger from './logger';

let redis: any = null;

export const connectRedis = async () => {
  redis = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
  redis.on('error', (err: any) => logger.error('Redis error:', err));
  await redis.connect();
  logger.info('Redis connected');
  return redis;
};

export const getRedis = () => redis;

export const disconnectRedis = async () => {
  if (redis) await redis.disconnect();
};

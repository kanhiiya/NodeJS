import { Request, Response, NextFunction } from 'express';
import { metrics } from '../utils/metrics';

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  metrics.activeConnections++;
  metrics.httpRequests++;

  res.on('finish', () => {
    metrics.activeConnections--;
    if (res.statusCode >= 400) metrics.httpErrors++;
  });

  next();
};

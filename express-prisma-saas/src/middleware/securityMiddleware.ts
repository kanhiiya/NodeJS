import helmet from 'helmet';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';

export const securityHeaders = helmet();
export const preventParamPollution = hpp();
export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

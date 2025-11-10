import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

export class StatsController {
  async getSystemStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const [companies, users, posts] = await Promise.all([
        prisma.tenant.count(),
        prisma.user.count(),
        prisma.post.count(),
      ]);

      res.json({ status: 'success', data: { companies, users, posts } });
    } catch (error) {
      next(error);
    }
  }
}

export const statsController = new StatsController();

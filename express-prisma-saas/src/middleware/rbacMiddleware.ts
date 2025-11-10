import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AuthRequest } from './authMiddleware';

export const authorize = (...roles: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { role: true },
      });

      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ status: 'error', message: 'Access denied' });
      }

      next();
    } catch (error) {
      res.status(403).json({ status: 'error', message: 'Auth failed' });
    }
  };
};

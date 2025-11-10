import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { AuthRequest } from './authMiddleware';

export const extractTenant = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { tenantId: true },
    });

    if (!user?.tenantId) {
      return res.status(403).json({ status: 'error', message: 'Tenant not found' });
    }

    req.tenantId = user.tenantId;
    next();
  } catch (error) {
    res.status(403).json({ status: 'error', message: 'Tenant error' });
  }
};

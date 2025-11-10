import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

export class ProfileController {
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.userId } });
      res.json({ status: 'success', data: { user } });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();

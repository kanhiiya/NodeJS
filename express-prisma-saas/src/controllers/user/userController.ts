import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

export class UserController {
  async removeFromCompany(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await prisma.user.delete({ where: { id: req.params.userId } });
      res.json({ status: 'success', message: 'Removed' });
    } catch (error) {
      next(error);
    }
  }

  async updateRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.update({
        where: { id: req.params.userId },
        data: { role: req.body.role },
      });

      res.json({ status: 'success', data: { user } });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';

export class AdminController {
  async getAllCompanies(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const companies = await prisma.tenant.findMany();
      res.json({ status: 'success', data: { companies } });
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();

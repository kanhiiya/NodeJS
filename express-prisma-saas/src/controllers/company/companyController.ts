import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { companyService } from '../../services/company/companyService';
import { prisma } from '../../utils/prisma';

export class CompanyController {
  async getStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const stats = await companyService.getStats(req.tenantId!);
      res.json({ status: 'success', data: stats });
    } catch (error) {
      next(error);
    }
  }

  async getUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await prisma.user.findMany({ where: { tenantId: req.tenantId } });
      res.json({ status: 'success', data: { users } });
    } catch (error) {
      next(error);
    }
  }
}

export const companyController = new CompanyController();

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { invitationService } from '../../services/company/invitationService';
import { prisma } from '../../utils/prisma';
import { invitationValidator } from '../../validators';

export class InvitationController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const parsed = invitationValidator.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ status: 'error', errors: parsed.error.issues });

      const invitation = await invitationService.create(req.tenantId!, parsed.data.email, parsed.data.role, req.userId!);
      res.status(201).json({ status: 'success', data: { invitation } });
    } catch (error) {
      next(error);
    }
  }

  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const invitations = await prisma.companyInvitation.findMany({ where: { companyId: req.tenantId } });
      res.json({ status: 'success', data: { invitations } });
    } catch (error) {
      next(error);
    }
  }
}

export const invitationController = new InvitationController();

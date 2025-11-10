import crypto from 'crypto';
import { prisma } from '../../utils/prisma';
import { Role } from '@prisma/client';

export class InvitationService {
  async create(
    companyId: string,
    email: string,
    role: string,
    createdBy: string
  ) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    return prisma.companyInvitation.create({
      data: {
        companyId,
        email,
        role: role as Role,
        token,
        expiresAt,
        createdBy,
      },
    });
  }

  async validate(token: string) {
    const inv = await prisma.companyInvitation.findUnique({
      where: { token },
      include: { company: true },
    });

    if (!inv || new Date() > inv.expiresAt || inv.acceptedAt) {
      throw new Error('Invalid invitation');
    }

    return inv;
  }

  async listInvitations(companyId: string) {
    return prisma.companyInvitation.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const invitationService = new InvitationService();

import { prisma } from '../../utils/prisma';
import logger from '../../utils/logger';

export class AuditService {
  async log(
    userId: string,
    tenantId: string,
    action: string,
    resource: string,
    resourceId?: string,
    changes?: any,
    ipAddress?: string,
    userAgent?: string
  ) {
    try {
      await prisma.auditLog.create({
        data: {
          userId,
          tenantId,
          action,
          resource,
          resourceId,
          changes,
          ipAddress,
          userAgent,
        },
      });
    } catch (error) {
      logger.error('Audit logging failed', { error });
    }
  }

  async getUserActivity(userId: string, limit: number = 50) {
    return prisma.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getCompanyActivity(tenantId: string, limit: number = 100) {
    return prisma.auditLog.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: { user: { select: { email: true, name: true } } },
    });
  }
}

export const auditService = new AuditService();

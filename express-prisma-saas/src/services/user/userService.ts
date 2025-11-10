import { prisma } from '../../utils/prisma';
import { Role } from '@prisma/client';

export class UserService {
  async getUsersByCompany(companyId: string) {
    return prisma.user.findMany({
      where: { tenantId: companyId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async removeUser(userId: string) {
    return prisma.user.delete({ where: { id: userId } });
  }

  async updateRole(userId: string, role: Role) {
    return prisma.user.update({
      where: { id: userId },
      data: { role },
    });
  }

  async getUser(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        tenantId: true,
        createdAt: true,
      },
    });
  }
}

export const userService = new UserService();

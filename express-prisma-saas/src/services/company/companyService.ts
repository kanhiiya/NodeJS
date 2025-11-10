import { prisma } from '../../utils/prisma';

export class CompanyService {
  async createCompany(name: string, adminId: string) {
    const slug = name.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
    return prisma.tenant.create({ data: { name, slug, adminId } });
  }

  async getStats(companyId: string) {
    const [users, posts] = await Promise.all([
      prisma.user.count({ where: { tenantId: companyId } }),
      prisma.post.count({ where: { tenantId: companyId } }),
    ]);
    return { users, posts };
  }
}

export const companyService = new CompanyService();

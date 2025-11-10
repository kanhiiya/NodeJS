import { prisma } from '../utils/prisma';

export class CompanyRepository {
  async findById(id: string) {
    return prisma.tenant.findUnique({ where: { id } });
  }

  async findAll() {
    return prisma.tenant.findMany();
  }
}

export const companyRepository = new CompanyRepository();

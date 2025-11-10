import { prisma } from '../utils/prisma';

export class PostRepository {
  async create(data: any) {
    return prisma.post.create({ data });
  }

  async findMany(where: any, skip: number, take: number) {
    return prisma.post.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } });
  }

  async count(where: any) {
    return prisma.post.count({ where });
  }
}

export const postRepository = new PostRepository();

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { prisma } from '../../utils/prisma';
import { cacheService } from '../../utils/cache';
import { createPostValidator, updatePostValidator } from '../../validators';

export class PostController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const parsed = createPostValidator.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ status: 'error', errors: parsed.error.issues });

      const post = await prisma.post.create({
        data: { ...parsed.data, authorId: req.userId!, tenantId: req.tenantId! },
        include: { author: { select: { id: true, name: true, email: true } } },
      });

      // Invalidate cache
      await cacheService.invalidatePattern(`posts:${req.tenantId}:*`);

      res.status(201).json({ status: 'success', data: { post } });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.tenantId) {
        return res.status(403).json({ status: 'error', message: 'Tenant not found' });
      }

      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, parseInt(req.query.limit as string) || 10);
      const search = (req.query.search as string) || '';
      const published = req.query.published as string;
      const sortBy = (req.query.sortBy as string) || 'createdAt';
      const sortOrder = (req.query.sortOrder as string) || 'desc';

      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = { tenantId: req.tenantId };

      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (published !== undefined) {
        where.published = published === 'true';
      }

      // Check cache
      const cacheKey = cacheService.generateKey(
        'posts',
        req.tenantId,
        page.toString(),
        limit.toString(),
        search,
        published || '',
        sortBy,
        sortOrder
      );
      
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        return res.json({ status: 'success', data: cached });
      }

      const [posts, total] = await Promise.all([
        prisma.post.findMany({
          where,
          include: { author: true },
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
        }),
        prisma.post.count({ where }),
      ]);

      const response = {
        posts,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };

      // Cache result
      await cacheService.set(cacheKey, response);

      res.json({ status: 'success', data: response });
    } catch (error) {
      next(error);
    }
  }

  async search(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.tenantId) {
        return res.status(403).json({ status: 'error', message: 'Tenant not found' });
      }

      const query = req.query.q as string;
      const limit = Math.min(50, parseInt(req.query.limit as string) || 10);

      if (!query || query.length < 2) {
        return res.status(400).json({ status: 'error', message: 'Query too short' });
      }

      const posts = await prisma.post.findMany({
        where: {
          tenantId: req.tenantId,
          AND: [
            {
              OR: [
                { title: { contains: query, mode: 'insensitive' } },
                { content: { contains: query, mode: 'insensitive' } },
              ],
            },
          ],
        },
        select: {
          id: true,
          title: true,
          content: true,
          published: true,
          createdAt: true,
        },
        take: limit,
      });

      res.json({ status: 'success', data: { posts, count: posts.length } });
    } catch (error) {
      next(error);
    }
  }

  async getOne(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.tenantId) {
        return res.status(403).json({ status: 'error', message: 'Tenant not found' });
      }

      const post = await prisma.post.findFirst({
        where: { id: req.params.id, tenantId: req.tenantId },
        include: { author: true },
      });

      if (!post) return res.status(404).json({ status: 'error', message: 'Not found' });
      res.json({ status: 'success', data: { post } });
    } catch (error) {
      next(error);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.tenantId) {
        return res.status(403).json({ status: 'error', message: 'Tenant not found' });
      }

      const parsed = updatePostValidator.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ status: 'error', errors: parsed.error.issues });

      const post = await prisma.post.update({
        where: { id: req.params.id },
        data: parsed.data,
      });

      await cacheService.invalidatePattern(`posts:${req.tenantId}:*`);

      res.json({ status: 'success', data: { post } });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      if (!req.tenantId) {
        return res.status(403).json({ status: 'error', message: 'Tenant not found' });
      }

      await prisma.post.delete({ where: { id: req.params.id } });
      await cacheService.invalidatePattern(`posts:${req.tenantId}:*`);
      res.json({ status: 'success', message: 'Deleted' });
    } catch (error) {
      next(error);
    }
  }
}

export const postController = new PostController();

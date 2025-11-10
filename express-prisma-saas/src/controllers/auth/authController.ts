import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/authMiddleware';
import { authService } from '../../services/auth/authService';
import { prisma } from '../../utils/prisma';
import { loginValidator } from '../../validators';

export class AuthController {
  async login(req: any, res: Response, next: NextFunction) {
    try {
      const parsed = loginValidator.safeParse(req.body);
      if (!parsed.success)
        return res.status(400).json({ status: 'error', errors: parsed.error.issues });

      const result = await authService.login(parsed.data.email, parsed.data.password);
      res.json({ status: 'success', data: result });
    } catch (error) {
      next(error);
    }
  }

  async logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const token = req.headers.authorization?.substring(7);

      if (!token) {
        return res.status(400).json({
          status: 'error',
          message: 'No token provided',
        });
      }

      await authService.logout(req.userId!, token);

      res.json({
        status: 'success',
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found',
        });
      }

      res.json({
        status: 'success',
        data: { user },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();

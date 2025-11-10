import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../utils/prisma';
import { JWTService } from './jwtService';
import { tokenBlacklist } from '../../utils/tokenBlacklist';

export class AuthService {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new Error('Invalid credentials');
    }

    const { accessToken, refreshToken } = JWTService.generateTokens(user.id);

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken, lastLogin: new Date() },
    });

    return {
      user: { id: user.id, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: string, token: string) {
    // Decode token to get expiry time
    try {
      const decoded = jwt.decode(token) as any;
      const expiresAt = new Date(decoded.exp * 1000);

      // Add token to blacklist
      await tokenBlacklist.add(token, userId, expiresAt);

      // Clear refresh token
      await prisma.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });

      return { success: true };
    } catch (error) {
      throw new Error('Failed to logout');
    }
  }

  async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }
}

export const authService = new AuthService();

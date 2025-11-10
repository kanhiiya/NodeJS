import jwt from 'jsonwebtoken';

export class JWTService {
  static generateTokens(userId: string) {
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'dev-refresh';

    const accessToken = jwt.sign(
      { userId },
      secret,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { userId },
      refreshSecret,
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  static verify(token: string): any {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  static verifyRefresh(token: string): any {
    try {
      return jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET || 'dev-refresh'
      );
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }
}

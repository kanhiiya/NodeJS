import speakeasy from 'speakeasy';
import { prisma } from '../../utils/prisma';

export class TwoFactorService {
  async generateSecret(userId: string) {
    const secret = speakeasy.generateSecret({
      name: 'SaaS Platform',
      issuer: 'SaaS',
      length: 32,
    });

    const backupCodes = Array.from({ length: 10 }, () =>
      Math.random().toString(36).substring(2, 10).toUpperCase()
    );

    await prisma.twoFactor.upsert({
      where: { userId },
      create: {
        userId,
        secret: secret.base32,
        backupCodes,
      },
      update: {
        secret: secret.base32,
        backupCodes,
      },
    });

    return { secret: secret.base32, qrCode: secret.otpauth_url, backupCodes };
  }

  async verify(userId: string, token: string): Promise<boolean> {
    const twoFactor = await prisma.twoFactor.findUnique({ where: { userId } });
    if (!twoFactor) return false;

    return speakeasy.totp.verify({
      secret: twoFactor.secret,
      encoding: 'base32',
      token,
      window: 2,
    });
  }

  async enable(userId: string) {
    return prisma.twoFactor.update({
      where: { userId },
      data: { isEnabled: true },
    });
  }

  async disable(userId: string) {
    return prisma.twoFactor.update({
      where: { userId },
      data: { isEnabled: false },
    });
  }
}

export const twoFactorService = new TwoFactorService();

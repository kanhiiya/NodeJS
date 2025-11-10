import crypto from 'crypto';
import { prisma } from '../../utils/prisma';

export class ApiKeyService {
  async generateKey(userId: string, tenantId: string, name: string) {
    const key = 'sk_' + crypto.randomBytes(24).toString('hex');
    const secret = crypto.randomBytes(32).toString('hex');

    return prisma.apiKey.create({
      data: {
        name,
        key,
        secret,
        userId,
        tenantId,
      },
      select: {
        id: true,
        name: true,
        key: true,
        secret: true,
        createdAt: true,
      },
    });
  }

  async validateKey(key: string) {
    const apiKey = await prisma.apiKey.findUnique({
      where: { key },
      include: { user: true, tenant: true },
    });

    if (!apiKey || !apiKey.isActive) {
      return null;
    }

    if (apiKey.expiresAt && new Date() > apiKey.expiresAt) {
      return null;
    }

    await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    });

    return apiKey;
  }

  async revokeKey(keyId: string) {
    return prisma.apiKey.update({
      where: { id: keyId },
      data: { isActive: false },
    });
  }

  async listKeys(userId: string) {
    return prisma.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        key: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
        expiresAt: true,
      },
    });
  }
}

export const apiKeyService = new ApiKeyService();

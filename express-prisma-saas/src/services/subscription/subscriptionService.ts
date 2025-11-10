import { prisma } from '../../utils/prisma';

export class SubscriptionService {
  async getSubscription(tenantId: string) {
    return prisma.subscription.findUnique({
      where: { tenantId },
      include: { usageMetrics: true },
    });
  }

  async createSubscription(tenantId: string, plan: string = 'FREE') {
    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return prisma.subscription.create({
      data: {
        tenantId,
        plan,
        status: 'ACTIVE',
        currentPeriodStart: now,
        currentPeriodEnd: endOfMonth,
        billingEmail: '',
      },
    });
  }

  async upgradePlan(tenantId: string, newPlan: string) {
    return prisma.subscription.update({
      where: { tenantId },
      data: { plan: newPlan },
    });
  }

  async trackUsage(subscriptionId: string, metric: string, value: number) {
    return prisma.usageMetric.upsert({
      where: { id: `${subscriptionId}-${metric}` },
      update: { value: { increment: value } },
      create: {
        subscriptionId,
        metric,
        value,
        resetAt: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
      },
    });
  }

  async checkLimit(tenantId: string, metric: string): Promise<boolean> {
    const subscription = await prisma.subscription.findUnique({
      where: { tenantId },
      include: { usageMetrics: { where: { metric } } },
    });

    if (!subscription) return false;

    const usage = subscription.usageMetrics[0];
    if (!usage || !usage.limit) return true;

    return usage.value < usage.limit;
  }
}

export const subscriptionService = new SubscriptionService();

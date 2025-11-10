import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { authorize } from '../middleware/rbacMiddleware';
import { extractTenant } from '../middleware/tenantMiddleware';
import { adminController, statsController } from '../controllers/admin';

const router = Router();

router.use(authenticate);

// Company admin routes
router.get('/audit-logs', extractTenant, authorize('COMPANY_ADMIN'), async (req: any, res, next) => {
  try {
    const { auditService } = await import('../services/audit/auditService');
    const logs = await auditService.getCompanyActivity(req.tenantId);
    res.json({ status: 'success', data: { logs } });
  } catch (error) {
    next(error);
  }
});

router.get('/api-keys', extractTenant, authorize('COMPANY_ADMIN'), async (req: any, res, next) => {
  try {
    const { apiKeyService } = await import('../services/apiKey/apiKeyService');
    const keys = await apiKeyService.listKeys(req.userId);
    res.json({ status: 'success', data: { keys } });
  } catch (error) {
    next(error);
  }
});

router.post('/api-keys', extractTenant, authorize('COMPANY_ADMIN'), async (req: any, res, next) => {
  try {
    const { apiKeyService } = await import('../services/apiKey/apiKeyService');
    const key = await apiKeyService.generateKey(req.userId, req.tenantId, req.body.name);
    res.status(201).json({ status: 'success', data: { key } });
  } catch (error) {
    next(error);
  }
});

// Super admin routes
router.use(authorize('SUPER_ADMIN'));

router.get('/companies', (req, res, next) => adminController.getAllCompanies(req, res, next));
router.get('/stats', (req, res, next) => statsController.getSystemStats(req, res, next));

export default router;

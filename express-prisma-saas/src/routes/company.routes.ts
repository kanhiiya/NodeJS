import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { authorize } from '../middleware/rbacMiddleware';
import { extractTenant } from '../middleware/tenantMiddleware';
import { companyController, invitationController } from '../controllers/company';

const router = Router();

router.use(authenticate, extractTenant);
router.get('/stats', (req, res, next) => companyController.getStats(req, res, next));
router.get('/users', (req, res, next) => companyController.getUsers(req, res, next));

router.use(authorize('COMPANY_ADMIN'));
router.post('/invitations', (req, res, next) => invitationController.create(req, res, next));
router.get('/invitations', (req, res, next) => invitationController.list(req, res, next));

export default router;

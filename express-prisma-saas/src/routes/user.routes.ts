import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { extractTenant } from '../middleware/tenantMiddleware';
import { profileController, userController } from '../controllers/user';
import { authorize } from '../middleware/rbacMiddleware';

const router = Router();

router.use(authenticate, extractTenant);
router.get('/profile', (req, res, next) => profileController.getProfile(req, res, next));

router.use(authorize('COMPANY_ADMIN'));
router.delete('/:userId', (req, res, next) => userController.removeFromCompany(req, res, next));
router.patch('/:userId/role', (req, res, next) => userController.updateRole(req, res, next));

export default router;

import { Router } from 'express';
import { authController, companyAuthController } from '../controllers/auth';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/register-company', (req, res, next) => companyAuthController.registerCompany(req, res, next));
router.post('/register-with-invitation', (req, res, next) => companyAuthController.registerWithInvitation(req, res, next));
router.post('/login', (req, res, next) => authController.login(req, res, next));
router.post('/logout', authenticate, (req, res, next) => authController.logout(req, res, next));
router.get('/profile', authenticate, (req, res, next) => authController.getProfile(req, res, next));

export default router;

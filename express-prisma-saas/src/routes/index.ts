import { Router } from 'express';
import authRoutes from './auth.routes';
import companyRoutes from './company.routes';
import postRoutes from './post.routes';
import adminRoutes from './admin.routes';
import userRoutes from './user.routes';
import healthRoutes from './health.routes';
import metricsRoutes from './metrics.routes';

const router = Router();

router.use('/', healthRoutes);
router.use('/', metricsRoutes);
router.use('/auth', authRoutes);
router.use('/company', companyRoutes);
router.use('/posts', postRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);

export default router;

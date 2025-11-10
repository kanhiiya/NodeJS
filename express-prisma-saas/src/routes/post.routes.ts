import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware';
import { extractTenant } from '../middleware/tenantMiddleware';
import { postController } from '../controllers/post';

const router = Router();

router.use(authenticate, extractTenant);
router.post('/', (req, res, next) => postController.create(req, res, next));
router.get('/', (req, res, next) => postController.getAll(req, res, next));
router.get('/:id', (req, res, next) => postController.getOne(req, res, next));
router.patch('/:id', (req, res, next) => postController.update(req, res, next));
router.delete('/:id', (req, res, next) => postController.delete(req, res, next));

export default router;

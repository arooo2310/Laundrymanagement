import { Router } from 'express';
import { getNotices, createNotice, deleteNotice, createNoticeSchema } from '../controllers/notice.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.get('/', getNotices);
router.post('/', requireAuth, requireAdmin, validateBody(createNoticeSchema), createNotice);
router.delete('/:id', requireAuth, requireAdmin, deleteNotice);

export default router;

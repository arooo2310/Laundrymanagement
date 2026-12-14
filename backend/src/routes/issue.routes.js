import { Router } from 'express';
import { getIssues, createIssue, updateIssue, createIssueSchema, updateIssueSchema } from '../controllers/issue.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.get('/', requireAuth, getIssues);
router.post('/', requireAuth, validateBody(createIssueSchema), createIssue);
router.patch('/:id', requireAuth, requireAdmin, validateBody(updateIssueSchema), updateIssue);

export default router;

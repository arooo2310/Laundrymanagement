import { Router } from 'express';
import { getMachines, updateMachine, updateMachineSchema } from '../controllers/machine.controller.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.get('/', getMachines);
router.patch('/:id', requireAuth, requireAdmin, validateBody(updateMachineSchema), updateMachine);

export default router;

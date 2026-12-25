import { Router } from 'express';
import { deleteFollowUp, updateFollowUp } from '../controllers/trackingController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { updateFollowUpSchema } from '../validators/contactValidators.js';

const router = Router();

router.use(requireAuth);

router.patch('/:id', validateBody(updateFollowUpSchema), updateFollowUp);
router.delete('/:id', deleteFollowUp);

export default router;

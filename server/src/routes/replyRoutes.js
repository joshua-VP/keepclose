import { Router } from 'express';
import { updateReply } from '../controllers/trackingController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { updateReplySchema } from '../validators/contactValidators.js';

const router = Router();

router.patch('/:id', requireAuth, validateBody(updateReplySchema), updateReply);

export default router;

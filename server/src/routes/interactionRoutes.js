import { Router } from 'express';
import { deleteInteraction } from '../controllers/trackingController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.delete('/:id', requireAuth, deleteInteraction);

export default router;

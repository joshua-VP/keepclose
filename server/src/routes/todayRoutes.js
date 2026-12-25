import { Router } from 'express';
import { today } from '../controllers/trackingController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.get('/', requireAuth, today);

export default router;

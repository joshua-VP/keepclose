import { Router } from 'express';
import { updateSettings } from '../controllers/settingsController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { settingsSchema } from '../validators/settingsValidators.js';

const router = Router();

router.patch('/', requireAuth, validateBody(settingsSchema), updateSettings);

export default router;

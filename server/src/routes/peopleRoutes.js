import { Router } from 'express';
import {
  createPerson,
  deletePerson,
  getPeople,
  getPerson,
  updatePerson,
} from '../controllers/peopleController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { createPersonSchema, updatePersonSchema } from '../validators/peopleValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', getPeople);
router.post('/', validateBody(createPersonSchema), createPerson);
router.get('/:id', getPerson);
router.patch('/:id', validateBody(updatePersonSchema), updatePerson);
router.delete('/:id', deletePerson);

export default router;

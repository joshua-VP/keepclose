import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import { peopleSearchSchema, peopleCreateSchema, peopleUpdateSchema } from '../validators/peopleValidators.js';
import { getPeople, createPerson, getPerson, updatePerson, deletePerson } from '../controllers/peopleController.js';

const router = Router();

router.get('/', requireAuth, validateBody(peopleSearchSchema), getPeople);
router.post('/', requireAuth, validateBody(peopleCreateSchema), createPerson);
router.get('/:id', requireAuth, validateBody(peopleUpdateSchema), getPerson);
router.patch('/:id', requireAuth, validateBody(peopleUpdateSchema), updatePerson);
router.delete('/:id', requireAuth, validateBody(peopleUpdateSchema), deletePerson);

export default router;
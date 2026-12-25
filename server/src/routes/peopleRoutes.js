import { Router } from 'express';
import * as people from '../controllers/peopleController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateBody } from '../middleware/validate.js';
import {
  followUpSchema,
  interactionSchema,
  noteSchema,
} from '../validators/contactValidators.js';
import { createPersonSchema, updatePersonSchema } from '../validators/peopleValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', people.getPeople);
router.post('/', validateBody(createPersonSchema), people.createPerson);
router.get('/:id', people.getPerson);
router.patch('/:id', validateBody(updatePersonSchema), people.updatePerson);
router.delete('/:id', people.deletePerson);

router.post('/:id/notes', validateBody(noteSchema), people.addNote);
router.delete('/:id/notes/:noteId', people.deleteNote);
router.post('/:id/interactions', validateBody(interactionSchema), people.logContact);
router.post('/:id/reply', people.oweReply);
router.post('/:id/follow-ups', validateBody(followUpSchema), people.addFollowUp);

export default router;

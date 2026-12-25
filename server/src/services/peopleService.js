import Person from '../models/Person.js';
import { findOwned } from '../utils/findOwned.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function listPeople(userId, search = '') {
  const filter = { userId };
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };

  // The collation sorts names without regard to upper and lower case.
  return Person.find(filter).sort({ name: 1 }).collation({ locale: 'en', strength: 2 });
}

export function createPerson(userId, details) {
  return Person.create({ ...details, userId });
}

export async function updatePerson(userId, id, changes) {
  const person = await findOwned(Person, id, userId);
  person.set(changes);
  return person.save();
}

export async function deletePerson(userId, id) {
  const person = await findOwned(Person, id, userId);
  await person.deleteOne();
}

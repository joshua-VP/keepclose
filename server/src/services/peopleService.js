import FollowUp from '../models/FollowUp.js';
import Interaction from '../models/Interaction.js';
import Person from '../models/Person.js';
import Reply from '../models/Reply.js';
import { findOwned } from '../utils/findOwned.js';
import { getContactStatus } from './timerService.js';

const HISTORY_LIMIT = 50;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Adds the calculated status to the saved details.
export function presentPerson(person, user) {
  return { ...person.toJSON(), contact: getContactStatus(person, user) };
}

export async function listPeople(user, search = '') {
  const filter = { userId: user.id };
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };

  const [people, waitingIds] = await Promise.all([
    // The collation sorts names without regard to upper and lower case.
    Person.find(filter).sort({ name: 1 }).collation({ locale: 'en', strength: 2 }),
    Reply.distinct('personId', { userId: user.id, status: 'open' }),
  ]);
  const waiting = new Set(waitingIds.map(String));

  return people.map((person) => ({
    ...presentPerson(person, user),
    owesReply: waiting.has(person.id),
  }));
}

export async function getPersonDetails(user, id) {
  const person = await findOwned(Person, id, user.id);
  const [reply, followUps, interactions] = await Promise.all([
    Reply.findOne({ userId: user.id, personId: id, status: 'open' }),
    FollowUp.find({ personId: id, completedAt: null }).sort({ dueOn: 1 }),
    Interaction.find({ personId: id }).sort({ happenedAt: -1 }).limit(HISTORY_LIMIT),
  ]);
  return { person: presentPerson(person, user), reply, followUps, interactions };
}

export async function createPerson(user, details) {
  const person = await Person.create({ ...details, userId: user.id });
  return presentPerson(person, user);
}

export async function updatePerson(user, id, changes) {
  const person = await findOwned(Person, id, user.id);
  person.set(changes);
  await person.save();
  return presentPerson(person, user);
}

export async function deletePerson(user, id) {
  const person = await findOwned(Person, id, user.id);
  const owned = { personId: person.id };

  // The person goes last, so a failure part-way through can simply be retried.
  await Promise.all([
    Interaction.deleteMany(owned),
    Reply.deleteMany(owned),
    FollowUp.deleteMany(owned),
  ]);
  await person.deleteOne();
}

export async function addNote(user, id, text) {
  const person = await findOwned(Person, id, user.id);
  person.notes.push({ text });
  await person.save();
  return person.notes.at(-1);
}

export async function deleteNote(user, id, noteId) {
  const person = await findOwned(Person, id, user.id);
  person.notes.pull(noteId);
  await person.save();
}

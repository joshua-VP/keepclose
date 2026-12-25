import FollowUp from '../models/FollowUp.js';
import Person from '../models/Person.js';
import { findOwned } from '../utils/findOwned.js';

export async function addFollowUp(userId, personId, details) {
  const person = await findOwned(Person, personId, userId);
  return FollowUp.create({ ...details, userId, personId: person.id });
}

export async function setCompleted(userId, id, completed) {
  const followUp = await findOwned(FollowUp, id, userId);
  followUp.completedAt = completed ? new Date() : null;
  return followUp.save();
}

export async function deleteFollowUp(userId, id) {
  const followUp = await findOwned(FollowUp, id, userId);
  await followUp.deleteOne();
}

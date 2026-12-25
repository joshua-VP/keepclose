import Interaction from '../models/Interaction.js';
import Person from '../models/Person.js';
import Reply from '../models/Reply.js';
import { findOwned } from '../utils/findOwned.js';
import { HttpError } from '../utils/HttpError.js';

const MONGO_DUPLICATE_KEY = 11000;

// Recalculated from the history, so logging or deleting an older contact
// never leaves the wrong date behind.
async function refreshLastContact(personId) {
  const latest = await Interaction.findOne({ personId }).sort({ happenedAt: -1 });
  await Person.updateOne(
    { _id: personId },
    { lastContactedAt: latest?.happenedAt ?? null },
  );
}

export async function logContact(userId, personId, { type, note, happenedAt = new Date() }) {
  const person = await findOwned(Person, personId, userId);
  const interaction = await Interaction.create({
    userId,
    personId: person.id,
    type,
    note,
    happenedAt,
  });
  await refreshLastContact(person.id);

  // Being in touch settles any message received before then.
  await Reply.updateMany(
    { userId, personId: person.id, status: 'open', receivedAt: { $lte: happenedAt } },
    { status: 'replied' },
  );
  return interaction;
}

export async function deleteInteraction(userId, id) {
  const interaction = await findOwned(Interaction, id, userId);
  await interaction.deleteOne();
  await refreshLastContact(interaction.personId);
}

export async function oweReply(userId, personId) {
  const person = await findOwned(Person, personId, userId);
  const filter = { userId, personId: person.id, status: 'open' };
  const save = () =>
    Reply.findOneAndUpdate(
      filter,
      { $setOnInsert: { receivedAt: new Date() } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    );

  try {
    return await save();
  } catch (error) {
    // Two requests at once: the other one created the entry, so use that.
    if (error.code === MONGO_DUPLICATE_KEY) return save();
    throw error;
  }
}

export async function updateReply(userId, id, changes) {
  const reply = await findOwned(Reply, id, userId);

  // Matching on "open" means a double click cannot log the contact twice.
  const updated = await Reply.findOneAndUpdate(
    { _id: reply.id, status: 'open' },
    changes,
    { returnDocument: 'after' },
  );
  if (!updated) throw new HttpError(409, 'This reply has already been dealt with');

  if (changes.status === 'replied') {
    await logContact(userId, updated.personId, { type: 'text' });
  }
  return updated;
}

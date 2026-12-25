import mongoose from 'mongoose';
import { HttpError } from './HttpError.js';

// Finds one of the user's own records. Someone else's record, a missing one and
// an invalid id all look the same, so nothing is revealed about other users.
export async function findOwned(Model, id, userId) {
  const record = mongoose.isValidObjectId(id)
    ? await Model.findOne({ _id: id, userId })
    : null;

  if (!record) throw new HttpError(404, `${Model.modelName} not found`);
  return record;
}

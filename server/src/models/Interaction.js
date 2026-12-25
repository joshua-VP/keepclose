import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const INTERACTION_TYPES = ['call', 'text', 'visit', 'other'];

const interactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
    type: { type: String, enum: INTERACTION_TYPES, required: true },
    happenedAt: { type: Date, required: true },
    note: { type: String, default: '' },
  },
  { timestamps: true, toJSON: jsonOptions },
);

interactionSchema.index({ personId: 1, happenedAt: -1 });

export default mongoose.model('Interaction', interactionSchema);

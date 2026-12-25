import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

export const RELATIONSHIPS = ['family', 'friend', 'partner', 'colleague', 'other'];
export const RHYTHM_UNITS = ['hours', 'days', 'weeks'];

const rhythmSchema = new mongoose.Schema(
  {
    every: { type: Number, required: true, min: 1 },
    unit: { type: String, required: true, enum: RHYTHM_UNITS },
  },
  { _id: false },
);

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { toJSON: jsonOptions },
);

const personSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    relationship: { type: String, enum: RELATIONSHIPS, default: 'friend' },
    phone: { type: String, default: null },
    rhythm: { type: rhythmSchema, default: null },
    lastContactedAt: { type: Date, default: null },
    notes: [noteSchema],
  },
  { timestamps: true, toJSON: jsonOptions },
);

// Also covers queries by userId alone.
personSchema.index({ userId: 1, name: 1 });

export default mongoose.model('Person', personSchema);

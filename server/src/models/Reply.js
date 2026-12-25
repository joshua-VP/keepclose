import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

// A message the user has seen but not answered yet.
const replySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
    status: { type: String, enum: ['open', 'replied', 'dismissed'], default: 'open' },
    receivedAt: { type: Date, required: true },
    remindAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// Several messages from one person still make a single entry in the queue.
replySchema.index(
  { userId: 1, personId: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } },
);

export default mongoose.model('Reply', replySchema);

import mongoose from 'mongoose';
import { jsonOptions } from '../utils/jsonOptions.js';

const followUpSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    personId: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
    text: { type: String, required: true },
    // A calendar day (YYYY-MM-DD), so it does not shift between time zones.
    dueOn: { type: String, required: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
);

followUpSchema.index({ userId: 1, completedAt: 1, dueOn: 1 });
followUpSchema.index({ personId: 1 });

export default mongoose.model('FollowUp', followUpSchema);

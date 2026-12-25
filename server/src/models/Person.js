import mongoose from 'mongoose';

const personSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    relationship: {
      type: String,
      enum: ['family', 'friend', 'partner', 'colleague', 'other'],
      default: 'friend',
    },
    phone: { type: String },
    rhythm: {
      type: {
        every: { type: Number, min: 1 },
        unit: { type: String, enum: ['hours', 'days', 'weeks'] },
      },
    },
    lastContactedAt: { type: Date },
    notes: [
      {
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Index on userId + name for search efficiency
personSchema.index({ userId: 1, name: 1 });

personSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.model('Person', personSchema);
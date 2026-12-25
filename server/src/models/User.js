import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Left out of queries unless explicitly requested.
    passwordHash: { type: String, required: true, select: false },
    timeZone: { type: String, default: 'UTC' },
    quietHours: {
      enabled: { type: Boolean, default: true },
      start: { type: String, default: '22:00' },
      end: { type: String, default: '08:00' },
    },
  },
  { timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return {
    id: this.id,
    name: this.name,
    email: this.email,
    timeZone: this.timeZone,
    quietHours: {
      enabled: this.quietHours.enabled,
      start: this.quietHours.start,
      end: this.quietHours.end,
    },
  };
};

export default mongoose.model('User', userSchema);

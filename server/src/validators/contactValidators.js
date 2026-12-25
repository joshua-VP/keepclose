import { z } from 'zod';
import { INTERACTION_TYPES } from '../models/Interaction.js';

// Allows for a phone or laptop clock that runs slightly fast.
const CLOCK_TOLERANCE_MS = 60 * 1000;
const MAX_TEXT = 500;

const dateTime = z.iso
  .datetime({ offset: true, error: 'Enter a valid date and time' })
  .transform((value) => new Date(value));

const requiredText = (message) =>
  z
    .string(message)
    .trim()
    .min(1, message)
    .max(MAX_TEXT, `Must be ${MAX_TEXT} characters or fewer`);

export const interactionSchema = z.object({
  type: z.enum(INTERACTION_TYPES, 'Choose how you were in touch'),
  happenedAt: dateTime
    .refine((date) => date.getTime() <= Date.now() + CLOCK_TOLERANCE_MS, {
      error: 'This can’t be in the future',
    })
    .optional(),
  note: z
    .string()
    .trim()
    .max(MAX_TEXT, `Must be ${MAX_TEXT} characters or fewer`)
    .default(''),
});

// Either settle the reply or ask to be reminded later.
export const updateReplySchema = z.union(
  [
    z.strictObject({ status: z.enum(['replied', 'dismissed']) }),
    z.strictObject({
      remindAt: dateTime.refine((date) => date.getTime() > Date.now()),
    }),
  ],
  'Mark it replied or dismissed, or choose a future reminder time',
);

export const noteSchema = z.object({ text: requiredText('Write a note first') });

export const followUpSchema = z.object({
  text: requiredText('Write what to follow up on'),
  dueOn: z.iso.date('Choose a date'),
});

export const updateFollowUpSchema = z.object({
  completed: z.boolean('Say whether it is completed'),
});

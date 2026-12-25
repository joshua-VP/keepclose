import { z } from 'zod';
import { RELATIONSHIPS, RHYTHM_UNITS } from '../models/Person.js';

const PHONE_MESSAGE = 'Start with + and the country code, for example +91 98765 43210';

const name = z
  .string('Enter a name')
  .trim()
  .min(1, 'Enter a name')
  .max(80, 'Name must be 80 characters or fewer');

const relationship = z.enum(RELATIONSHIPS, 'Choose a relationship');

// Saved without spaces or punctuation, ready for call and WhatsApp links.
const phone = z
  .string(PHONE_MESSAGE)
  .transform((value) => value.replace(/[\s().-]/g, ''))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, PHONE_MESSAGE))
  .nullable();

const rhythm = z
  .object({
    every: z
      .number('Enter a number')
      .int('Use a whole number')
      .min(1, 'Must be at least 1')
      .max(999, 'Must be 999 or less'),
    unit: z.enum(RHYTHM_UNITS, 'Choose hours, days or weeks'),
  })
  .nullable();

export const createPersonSchema = z.object({
  name,
  relationship: relationship.default('friend'),
  phone: phone.default(null),
  rhythm: rhythm.default(null),
});

export const updatePersonSchema = z
  .object({ name, relationship, phone, rhythm })
  .partial();

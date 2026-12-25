import { z } from 'zod';
import { timeZoneSchema } from './authValidators.js';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a time');

export const settingsSchema = z
  .object({
    timeZone: timeZoneSchema,
    quietHours: z
      .object({ enabled: z.boolean(), start: time, end: time })
      .refine(({ start, end }) => start !== end, {
        error: 'Start and end must be different',
        path: ['end'],
      }),
  })
  .partial();

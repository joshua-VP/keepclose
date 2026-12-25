import { z } from 'zod';

const RELATIONSHIP_ENUM = ['family', 'friend', 'partner', 'colleague', 'other'];
const PHONE_REGEX = /^\+[\d\s]+$/;

export const peopleSearchSchema = z.object({
  search: z.string().optional(),
});

export const peopleCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  relationship: z.enum(RELATIONSHIP_ENUM).default('friend'),
  phone: z
    .string()
    .regex(PHONE_REGEX, 'Phone must start with + and contain only digits and spaces')
    .nullish(),
  rhythm: z
    .object({
      every: z.number().positive(),
      unit: z.enum(['hours', 'days', 'weeks']),
    })
    .nullish(),
});

export const peopleUpdateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  relationship: z.enum(RELATIONSHIP_ENUM).optional(),
  phone: z
    .string()
    .regex(PHONE_REGEX, 'Phone must start with + and contain only digits and spaces')
    .nullish(),
  rhythm: z
    .object({
      every: z.number().positive(),
      unit: z.enum(['hours', 'days', 'weeks']),
    })
    .nullish(),
});

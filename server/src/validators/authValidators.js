import { z } from 'zod';

// bcrypt ignores everything after 72 bytes, so longer passwords are rejected.
const MAX_PASSWORD_BYTES = 72;

function isTimeZone(value) {
  try {
    Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const email = z
  .string('Enter your email')
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

export const timeZoneSchema = z
  .string('Choose a time zone')
  .refine(isTimeZone, { error: 'Unknown time zone' });

export const registerSchema = z.object({
  name: z
    .string('Enter your name')
    .trim()
    .min(1, 'Enter your name')
    .max(80, 'Name must be 80 characters or fewer'),
  email,
  password: z
    .string('Enter a password')
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, {
      error: 'Password is too long',
    }),
  timeZone: timeZoneSchema.default('UTC'),
});

export const loginSchema = z.object({
  email,
  password: z.string('Enter your password').min(1, 'Enter your password'),
});

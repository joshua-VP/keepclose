import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
  quiet: true,
});

const MIN_SECRET_LENGTH = 32;

export const env = {
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/keepclose',
  jwtSecret: process.env.JWT_SECRET || '',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  authRateLimit: Number(process.env.AUTH_RATE_LIMIT) || 20,
};

export function assertValidEnv() {
  if (env.jwtSecret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters. See server/.env.example.`,
    );
  }
}

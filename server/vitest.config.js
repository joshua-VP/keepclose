import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters',
      BCRYPT_ROUNDS: '4', // Fast hashing keeps the tests quick.
      AUTH_RATE_LIMIT: '1000',
    },
  },
});

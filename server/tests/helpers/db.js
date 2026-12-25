import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../../src/config/db.js';

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';

// Test files run in parallel, so each worker gets its own database.
const dbName = `keepclose_test_${process.env.VITEST_POOL_ID ?? '1'}`;

export async function connectTestDatabase() {
  await connectDatabase(TEST_URI, { dbName });
  // Wait for unique indexes, which some tests rely on.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export async function clearTestDatabase() {
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.deleteMany({})),
  );
}

export async function closeTestDatabase() {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
}

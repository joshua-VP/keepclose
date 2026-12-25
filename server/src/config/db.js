import mongoose from 'mongoose';

export async function connectDatabase(uri, options = {}) {
  // Fail quickly with a clear error instead of waiting the default 30 seconds.
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === mongoose.ConnectionStates.connected;
}

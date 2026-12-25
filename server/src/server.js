import app from './app.js';
import { connectDatabase } from './config/db.js';
import { assertValidEnv, env } from './config/env.js';

try {
  assertValidEnv();
} catch (error) {
  console.error(`Invalid configuration: ${error.message}`);
  process.exit(1);
}

try {
  await connectDatabase(env.mongoUri);
  console.log('Connected to MongoDB');
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  console.error('Check that MongoDB is running and MONGODB_URI is correct.');
  process.exit(1);
}

app.listen(env.port, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${env.port}`);
});

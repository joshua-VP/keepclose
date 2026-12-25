import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { disconnectDatabase } from '../src/config/db.js';
import { closeTestDatabase, connectTestDatabase } from './helpers/db.js';

describe('API basics', () => {
  beforeAll(() => connectTestDatabase());
  afterAll(async () => {
    // The last test disconnects, so reconnect to clean up.
    await connectTestDatabase();
    await closeTestDatabase();
  });

  it('reports ok when the database is connected', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Route not found');
  });

  it('returns a JSON 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{bad');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBeTruthy();
  });

  it('reports unavailable when the database is disconnected', async () => {
    await disconnectDatabase();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(503);
    expect(res.body.database).toBe('disconnected');
  });
});

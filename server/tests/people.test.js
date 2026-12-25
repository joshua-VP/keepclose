import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import {
  clearTestDatabase,
  closeTestDatabase,
  connectTestDatabase,
} from './helpers/db.js';
import { addPerson, createUser } from './helpers/users.js';

let agent;

beforeAll(connectTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  agent = await createUser();
});
afterAll(closeTestDatabase);

const names = (res) => res.body.people.map((person) => person.name);

describe('adding people', () => {
  it('saves a person and tidies the phone number', async () => {
    const res = await agent.post('/api/people').send({
      name: ' Grandma ',
      relationship: 'family',
      phone: '+91 98765-43210',
      rhythm: { every: 6, unit: 'hours' },
    });

    expect(res.status).toBe(201);
    expect(res.body.person).toMatchObject({
      id: expect.any(String),
      name: 'Grandma',
      relationship: 'family',
      phone: '+919876543210',
      rhythm: { every: 6, unit: 'hours' },
    });
    expect(res.body.person).not.toHaveProperty('_id');
    expect(res.body.person).not.toHaveProperty('userId');
  });

  it('only needs a name', async () => {
    const person = await addPerson(agent, { name: 'Sam' });
    expect(person).toMatchObject({ relationship: 'friend', phone: null, rhythm: null });
  });

  it.each([
    ['name', { name: '  ' }],
    ['relationship', { relationship: 'enemy' }],
    ['phone', { phone: '98765 43210' }],
    ['phone', { phone: '+ ' }],
    ['rhythm.every', { rhythm: { every: 1.5, unit: 'days' } }],
    ['rhythm.every', { rhythm: { every: 0, unit: 'days' } }],
    ['rhythm.unit', { rhythm: { every: 1, unit: 'years' } }],
  ])('rejects an invalid %s: %j', async (field, details) => {
    const res = await agent.post('/api/people').send({ name: 'Sam', ...details });
    expect(res.status).toBe(400);
    expect(res.body.error.fields).toHaveProperty([field]);
  });

  it('ignores fields the user may not set', async () => {
    const person = await addPerson(agent, {
      userId: '000000000000000000000000',
      lastContactedAt: '2020-01-01T00:00:00Z',
      notes: [{ text: 'injected' }],
    });
    expect(person).toMatchObject({ lastContactedAt: null, notes: [] });
    expect(names(await agent.get('/api/people'))).toEqual(['Sam']);
  });
});

describe('listing and searching', () => {
  it('sorts by name and searches without regard to case', async () => {
    for (const name of ['zoe', 'Sam (work)', 'Adam']) await addPerson(agent, { name });

    expect(names(await agent.get('/api/people'))).toEqual(['Adam', 'Sam (work)', 'zoe']);
    expect(names(await agent.get('/api/people?search=ZO'))).toEqual(['zoe']);
  });

  it('treats special characters literally', async () => {
    for (const name of ['Sam (work)', 'Adam']) await addPerson(agent, { name });

    expect(names(await agent.get('/api/people').query({ search: '(' }))).toEqual(['Sam (work)']);
    expect(names(await agent.get('/api/people').query({ search: '.*' }))).toEqual([]);
  });
});

describe('editing and deleting', () => {
  it('changes only what was sent', async () => {
    const { id } = await addPerson(agent, {
      relationship: 'family',
      rhythm: { every: 2, unit: 'days' },
    });
    const res = await agent.patch(`/api/people/${id}`).send({ phone: '+14155550123' });

    expect(res.body.person).toMatchObject({
      name: 'Sam',
      relationship: 'family',
      phone: '+14155550123',
      rhythm: { every: 2, unit: 'days' },
    });
  });

  it('clears phone and rhythm with null', async () => {
    const { id } = await addPerson(agent, {
      phone: '+14155550123',
      rhythm: { every: 2, unit: 'days' },
    });
    await agent.patch(`/api/people/${id}`).send({ phone: null, rhythm: null });

    const { person } = (await agent.get(`/api/people/${id}`)).body;
    expect(person).toMatchObject({ phone: null, rhythm: null });
  });

  it('deletes a person', async () => {
    const { id } = await addPerson(agent);
    expect((await agent.delete(`/api/people/${id}`)).status).toBe(204);
    expect((await agent.get(`/api/people/${id}`)).status).toBe(404);
  });

  it('returns 404 for an invalid id', async () => {
    expect((await agent.get('/api/people/nope')).status).toBe(404);
  });
});

describe('privacy', () => {
  it('requires login', async () => {
    expect((await request(app).get('/api/people')).status).toBe(401);
    expect((await request(app).post('/api/people').send({ name: 'X' })).status).toBe(401);
  });

  it('hides people from other users', async () => {
    const { id } = await addPerson(agent, { name: 'Private' });
    const other = await createUser('Ben');

    expect(names(await other.get('/api/people'))).toEqual([]);
    expect((await other.get(`/api/people/${id}`)).status).toBe(404);
    expect((await other.patch(`/api/people/${id}`).send({ name: 'Hacked' })).status).toBe(404);
    expect((await other.delete(`/api/people/${id}`)).status).toBe(404);
    expect((await agent.get(`/api/people/${id}`)).body.person.name).toBe('Private');
  });
});

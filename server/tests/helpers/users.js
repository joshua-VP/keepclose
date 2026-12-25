import request from 'supertest';
import app from '../../src/app.js';

// Signs up a user and returns a client that stays logged in as them.
export async function createUser(name = 'Asha') {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send({
    name,
    email: `${name.toLowerCase()}@example.com`,
    password: 'correct-horse',
    timeZone: 'UTC',
  });
  if (res.status !== 201) throw new Error(`Sign-up failed: ${res.status}`);
  return agent;
}

export async function addPerson(agent, details = {}) {
  const res = await agent.post('/api/people').send({ name: 'Sam', ...details });
  if (res.status !== 201) throw new Error(`Add person failed: ${res.status}`);
  return res.body.person;
}

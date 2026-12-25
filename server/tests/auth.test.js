import jwt from 'jsonwebtoken';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import {
  clearTestDatabase,
  closeTestDatabase,
  connectTestDatabase,
} from './helpers/db.js';

const account = {
  name: 'Asha',
  email: 'asha@example.com',
  password: 'correct-horse',
  timeZone: 'Asia/Kolkata',
};

const register = (body = account, client = request(app)) =>
  client.post('/api/auth/register').send(body);
const login = (body, client = request(app)) =>
  client.post('/api/auth/login').send(body);

beforeAll(connectTestDatabase);
beforeEach(clearTestDatabase);
afterAll(closeTestDatabase);

describe('register', () => {
  it('creates an account without exposing or storing the password', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Asha',
      email: 'asha@example.com',
      timeZone: 'Asia/Kolkata',
    });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);

    const saved = await User.findOne().select('+passwordHash');
    expect(saved.passwordHash).not.toContain(account.password);
  });

  it('sets a cookie that page scripts cannot read', async () => {
    const res = await register();
    const [cookie] = res.headers['set-cookie'];

    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
  });

  it('reports every invalid field', async () => {
    const res = await register({
      name: ' ',
      email: 'nope',
      password: 'short',
      timeZone: 'Mars/Base',
    });

    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields).sort()).toEqual([
      'email',
      'name',
      'password',
      'timeZone',
    ]);
  });

  it('handles a missing body', async () => {
    const res = await request(app).post('/api/auth/register');
    expect(res.status).toBe(400);
  });

  it('rejects passwords longer than bcrypt can use', async () => {
    const res = await register({ ...account, password: 'é'.repeat(40) });
    expect(res.body.error.fields.password).toBe('Password is too long');
  });

  it('rejects an email already used, ignoring case', async () => {
    await register();
    const res = await register({ ...account, email: ' ASHA@example.com ' });

    expect(res.status).toBe(409);
    expect(res.body.error.fields.email).toBeTruthy();
    expect(await User.countDocuments()).toBe(1);
  });

  it('creates one account when the same sign-up arrives twice', async () => {
    const results = await Promise.all([register(), register()]);
    expect(results.map((res) => res.status).sort()).toEqual([201, 409]);
  });
});

describe('login', () => {
  beforeEach(() => register());

  it('accepts the right password', async () => {
    const res = await login({ email: 'Asha@Example.com', password: account.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(account.email);
  });

  it('gives the same error for a wrong password and an unknown email', async () => {
    const wrong = await login({ email: account.email, password: 'wrong-one' });
    const unknown = await login({ email: 'x@example.com', password: 'wrong-one' });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('rejects query objects used in place of text', async () => {
    const res = await login({ email: { $ne: null }, password: { $ne: null } });
    expect(res.status).toBe(400);
  });
});

describe('session', () => {
  it('stays logged in until logout', async () => {
    const agent = request.agent(app);
    await register(account, agent);

    const before = await agent.get('/api/auth/me');
    expect(before.status).toBe(200);
    expect(before.body.user.name).toBe('Asha');

    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  const me = (token) =>
    request(app).get('/api/auth/me').set('Cookie', `keepclose_token=${token}`);

  it('rejects missing, forged and expired tokens', async () => {
    await register();
    const { id } = await User.findOne();
    const forged = jwt.sign({}, 'some-other-secret', { subject: id });
    const expired = jwt.sign({}, process.env.JWT_SECRET, {
      subject: id,
      expiresIn: -10,
    });

    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await me(forged)).status).toBe(401);
    expect((await me(expired)).status).toBe(401);
  });

  it('rejects a token whose account was deleted', async () => {
    const agent = request.agent(app);
    await register(account, agent);
    await User.deleteMany({});
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });
});

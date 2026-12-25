import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import FollowUp from '../src/models/FollowUp.js';
import Interaction from '../src/models/Interaction.js';
import Person from '../src/models/Person.js';
import Reply from '../src/models/Reply.js';
import {
  clearTestDatabase,
  closeTestDatabase,
  connectTestDatabase,
} from './helpers/db.js';
import { addPerson, createUser } from './helpers/users.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const fromNow = (ms) => new Date(Date.now() + ms).toISOString();
const day = (ms) => fromNow(ms).slice(0, 10);

let agent;
let sam;

const details = async (id = sam.id) => (await agent.get(`/api/people/${id}`)).body;
const today = async () => (await agent.get('/api/today')).body;
const log = (body) => agent.post(`/api/people/${sam.id}/interactions`).send(body);
const owe = () => agent.post(`/api/people/${sam.id}/reply`);

// Moves a person's start date back so their timer has run out.
const makeOverdue = ({ name }) =>
  Person.collection.updateOne(
    { name },
    { $set: { createdAt: new Date(Date.now() - 30 * DAY) } },
  );

beforeAll(connectTestDatabase);
beforeEach(async () => {
  await clearTestDatabase();
  agent = await createUser();
  await agent
    .patch('/api/settings')
    .send({ quietHours: { enabled: false, start: '22:00', end: '08:00' } });
  sam = await addPerson(agent, { name: 'Sam', rhythm: { every: 1, unit: 'weeks' } });
});
afterAll(closeTestDatabase);

describe('logging contact', () => {
  it('resets an overdue timer', async () => {
    await makeOverdue(sam);
    expect((await details()).person.contact.status).toBe('overdue');

    expect((await log({ type: 'call' })).status).toBe(201);
    const after = await details();
    expect(after.person.contact.status).toBe('ok');
    expect(after.interactions).toHaveLength(1);
  });

  it('keeps the latest date when an older contact is added', async () => {
    const recent = fromNow(-HOUR);
    await log({ type: 'call', happenedAt: recent });
    await log({ type: 'visit', happenedAt: fromNow(-5 * DAY) });
    expect((await details()).person.lastContactedAt).toBe(recent);
  });

  it('goes back to the previous date when the latest is deleted', async () => {
    const older = fromNow(-2 * DAY);
    await log({ type: 'call', happenedAt: older });
    const { interaction } = (await log({ type: 'text' })).body;

    expect((await agent.delete(`/api/interactions/${interaction.id}`)).status).toBe(204);
    expect((await details()).person.lastContactedAt).toBe(older);
  });

  it.each([
    ['happenedAt', { type: 'call', happenedAt: fromNow(DAY) }],
    ['happenedAt', { type: 'call', happenedAt: 'yesterday' }],
    ['type', { type: 'telepathy' }],
  ])('rejects a bad %s', async (field, body) => {
    const res = await log(body);
    expect(res.status).toBe(400);
    expect(res.body.error.fields).toHaveProperty(field);
  });
});

describe('reply queue', () => {
  it('keeps one entry per person, even with simultaneous taps', async () => {
    const results = await Promise.all([owe(), owe(), owe()]);
    expect(results.map((res) => res.status)).toEqual([200, 200, 200]);
    expect(await Reply.countDocuments()).toBe(1);
    expect((await today()).replies).toHaveLength(1);
  });

  it('marks as replied and logs the contact once', async () => {
    const { reply } = (await owe()).body;
    const send = () => agent.patch(`/api/replies/${reply.id}`).send({ status: 'replied' });
    const results = await Promise.all([send(), send()]);

    expect(results.map((res) => res.status).sort()).toEqual([200, 409]);
    expect(await Interaction.countDocuments()).toBe(1);
    expect((await today()).replies).toEqual([]);
  });

  it('dismisses without logging contact', async () => {
    const { reply } = (await owe()).body;
    await agent.patch(`/api/replies/${reply.id}`).send({ status: 'dismissed' });

    expect((await today()).replies).toEqual([]);
    expect(await Interaction.countDocuments()).toBe(0);
  });

  it('hides a snoozed reply until its time', async () => {
    const { reply } = (await owe()).body;
    await agent.patch(`/api/replies/${reply.id}`).send({ remindAt: fromNow(HOUR) });
    expect((await today()).replies).toEqual([]);
    expect((await details()).reply).toMatchObject({ status: 'open' });

    await Reply.updateOne({ _id: reply.id }, { remindAt: new Date(Date.now() - 1000) });
    expect((await today()).replies).toHaveLength(1);
  });

  it('closes when contact is logged, but not by contact from before the message', async () => {
    await owe();
    await log({ type: 'call', happenedAt: fromNow(-DAY) });
    expect((await details()).reply).not.toBeNull();
    await log({ type: 'call' });
    expect((await details()).reply).toBeNull();
  });

  it('can be owed again after replying', async () => {
    const { reply } = (await owe()).body;
    await agent.patch(`/api/replies/${reply.id}`).send({ status: 'replied' });
    await owe();
    expect((await today()).replies).toHaveLength(1);
  });

  it.each([{}, { status: 'open' }, { remindAt: fromNow(-HOUR) }, { userId: 'x' }])(
    'rejects %j',
    async (body) => {
      const { reply } = (await owe()).body;
      const res = await agent.patch(`/api/replies/${reply.id}`).send(body);
      expect(res.status).toBe(400);
    },
  );
});

describe('notes and follow-ups', () => {
  it('adds and deletes a note', async () => {
    const res = await agent.post(`/api/people/${sam.id}/notes`).send({ text: 'Allergic to nuts' });
    expect(res.status).toBe(201);
    expect((await details()).person.notes).toMatchObject([
      { id: res.body.note.id, text: 'Allergic to nuts' },
    ]);

    await agent.delete(`/api/people/${sam.id}/notes/${res.body.note.id}`);
    expect((await details()).person.notes).toEqual([]);
  });

  it('rejects empty text and impossible dates', async () => {
    const note = await agent.post(`/api/people/${sam.id}/notes`).send({ text: ' ' });
    expect(note.status).toBe(400);
    const followUp = await agent
      .post(`/api/people/${sam.id}/follow-ups`)
      .send({ text: 'Hi', dueOn: '2026-02-31' });
    expect(followUp.body.error.fields).toHaveProperty('dueOn');
  });

  it('shows due follow-ups on Today until completed', async () => {
    const add = (text, dueOn) =>
      agent.post(`/api/people/${sam.id}/follow-ups`).send({ text, dueOn });
    const { followUp } = (await add('Ask about interview', day(0))).body;
    await add('Later', day(3 * DAY));

    const list = (await today()).followUps;
    expect(list.map((item) => item.text)).toEqual(['Ask about interview']);
    expect(list[0].person.name).toBe('Sam');

    await agent.patch(`/api/follow-ups/${followUp.id}`).send({ completed: true });
    expect((await today()).followUps).toEqual([]);
    expect((await details()).followUps.map((item) => item.text)).toEqual(['Later']);
  });
});

describe('today', () => {
  it('lists only people who need contact, most overdue first', async () => {
    await addPerson(agent, { name: 'Gran', rhythm: { every: 1, unit: 'hours' } });
    await addPerson(agent, { name: 'No timer' });
    await makeOverdue({ name: 'Sam' });
    await makeOverdue({ name: 'Gran' });
    await makeOverdue({ name: 'No timer' });
    await addPerson(agent, { name: 'Fresh', rhythm: { every: 1, unit: 'days' } });

    expect((await today()).contacts.map((person) => person.name)).toEqual(['Gran', 'Sam']);
  });
});

describe('settings', () => {
  it('saves quiet hours and time zone', async () => {
    const quietHours = { enabled: true, start: '23:00', end: '07:30' };
    const res = await agent.patch('/api/settings').send({ timeZone: 'Asia/Kolkata', quietHours });
    expect(res.body.user).toMatchObject({ timeZone: 'Asia/Kolkata', quietHours });
    expect((await agent.get('/api/auth/me')).body.user.quietHours).toEqual(quietHours);
  });

  it.each([
    { timeZone: 'Mars/Base' },
    { quietHours: { enabled: true, start: '25:00', end: '08:00' } },
    { quietHours: { enabled: true, start: '08:00', end: '08:00' } },
  ])('rejects %j', async (body) => {
    expect((await agent.patch('/api/settings').send(body)).status).toBe(400);
  });
});

describe('deleting and privacy', () => {
  const fill = async () => {
    const { interaction } = (await log({ type: 'call' })).body;
    const { reply } = (await owe()).body;
    const { followUp } = (
      await agent.post(`/api/people/${sam.id}/follow-ups`).send({ text: 'Hi', dueOn: day(0) })
    ).body;
    return { interaction, reply, followUp };
  };

  it('deleting a person removes everything about them', async () => {
    await fill();
    await agent.delete(`/api/people/${sam.id}`);
    const counts = await Promise.all(
      [Person, Interaction, Reply, FollowUp].map((model) => model.countDocuments()),
    );
    expect(counts).toEqual([0, 0, 0, 0]);
  });

  it('blocks every action on another user’s data', async () => {
    const { interaction, reply, followUp } = await fill();
    const ben = await createUser('Ben');
    const base = `/api/people/${sam.id}`;

    const results = await Promise.all([
      ben.post(`${base}/interactions`).send({ type: 'call' }),
      ben.post(`${base}/reply`),
      ben.post(`${base}/notes`).send({ text: 'x' }),
      ben.post(`${base}/follow-ups`).send({ text: 'x', dueOn: day(0) }),
      ben.delete(`/api/interactions/${interaction.id}`),
      ben.patch(`/api/replies/${reply.id}`).send({ status: 'replied' }),
      ben.patch(`/api/follow-ups/${followUp.id}`).send({ completed: true }),
      ben.delete(`/api/follow-ups/${followUp.id}`),
    ]);

    expect(results.map((res) => res.status)).toEqual(Array(8).fill(404));
    expect((await ben.get('/api/today')).body).toEqual({
      hasPeople: false,
      contacts: [],
      replies: [],
      followUps: [],
    });
    expect(await Interaction.countDocuments()).toBe(1);
  });
});

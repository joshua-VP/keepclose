import FollowUp from '../models/FollowUp.js';
import Person from '../models/Person.js';
import Reply from '../models/Reply.js';
import { presentPerson } from './peopleService.js';
import { localDate } from './timerService.js';

// Everything that answers "Who needs me today?"
export async function getToday(user) {
  const now = new Date();
  const userId = user.id;

  const [people, replies, followUps] = await Promise.all([
    Person.find({ userId }),
    Reply.find({
      userId,
      status: 'open',
      $or: [{ remindAt: null }, { remindAt: { $lte: now } }],
    }).sort({ receivedAt: 1 }),
    FollowUp.find({
      userId,
      completedAt: null,
      dueOn: { $lte: localDate(now, user.timeZone) },
    }).sort({ dueOn: 1 }),
  ]);

  const presented = people.map((person) => presentPerson(person, user));
  const byId = new Map(presented.map((person) => [person.id, person]));
  const withPerson = (records) =>
    records
      .map((record) => ({
        ...record.toJSON(),
        person: byId.get(String(record.personId)),
      }))
      .filter((record) => record.person);

  return {
    hasPeople: people.length > 0,
    contacts: presented
      .filter(({ contact }) => ['overdue', 'soon'].includes(contact.status))
      .sort((a, b) => a.contact.dueAt - b.contact.dueAt),
    replies: withPerson(replies),
    followUps: withPerson(followUps),
  };
}

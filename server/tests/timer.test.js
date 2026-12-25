import { describe, expect, it } from 'vitest';
import { getContactStatus, localDate, skipQuietHours } from '../src/services/timerService.js';

const at = (text) => new Date(text);
const night = { enabled: true, start: '22:00', end: '08:00' };
const user = (timeZone = 'UTC', quietHours = { enabled: false }) => ({ timeZone, quietHours });

describe('getContactStatus', () => {
  const person = {
    rhythm: { every: 10, unit: 'hours' },
    lastContactedAt: at('2026-01-10T08:00:00Z'),
    createdAt: at('2026-01-01T00:00:00Z'),
  };
  const statusAt = (time, who = person) => getContactStatus(who, user(), at(time)).status;

  it.each([
    ['2026-01-10T09:00:00Z', 'ok'],
    ['2026-01-10T16:00:00Z', 'ok'], // Exactly 20% left.
    ['2026-01-10T16:01:00Z', 'soon'],
    ['2026-01-10T17:59:00Z', 'soon'],
    ['2026-01-10T18:00:00Z', 'overdue'],
    ['2026-02-10T00:00:00Z', 'overdue'],
  ])('at %s is %s', (time, expected) => {
    expect(statusAt(time)).toBe(expected);
  });

  it('has no timer without a rhythm', () => {
    const result = getContactStatus({ ...person, rhythm: null }, user());
    expect(result).toEqual({ status: 'none', dueAt: null });
  });

  it('counts from when the person was added if never contacted', () => {
    const { dueAt } = getContactStatus({ ...person, lastContactedAt: null }, user());
    expect(dueAt).toEqual(at('2026-01-01T10:00:00Z'));
  });

  it.each([
    ['days', '2026-01-12T08:00:00Z'],
    ['weeks', '2026-01-24T08:00:00Z'],
  ])('supports %s', (unit, expected) => {
    const { dueAt } = getContactStatus({ ...person, rhythm: { every: 2, unit } }, user());
    expect(dueAt).toEqual(at(expected));
  });

  it('is not overdue until quiet hours end', () => {
    const late = { ...person, lastContactedAt: at('2026-01-10T17:00:00Z') }; // Due 03:00.
    const who = user('UTC', night);
    expect(getContactStatus(late, who, at('2026-01-11T07:59:00Z')).status).toBe('soon');
    expect(getContactStatus(late, who, at('2026-01-11T08:00:00Z')).status).toBe('overdue');
  });
});

describe('skipQuietHours', () => {
  it.each([
    ['before midnight', '2026-01-10T23:30:00Z', '2026-01-11T08:00:00Z'],
    ['after midnight', '2026-01-11T03:15:42Z', '2026-01-11T08:00:00Z'],
    ['at the start', '2026-01-10T22:00:00Z', '2026-01-11T08:00:00Z'],
    ['at the end', '2026-01-11T08:00:00Z', '2026-01-11T08:00:00Z'],
    ['daytime', '2026-01-10T12:00:00Z', '2026-01-10T12:00:00Z'],
  ])('%s', (label, input, expected) => {
    expect(skipQuietHours(at(input), user('UTC', night))).toEqual(at(expected));
  });

  it('handles quiet hours within one day', () => {
    const lunch = { enabled: true, start: '12:00', end: '14:00' };
    const result = skipQuietHours(at('2026-01-10T13:00:00Z'), user('UTC', lunch));
    expect(result).toEqual(at('2026-01-10T14:00:00Z'));
  });

  it('uses the user’s time zone', () => {
    // 20:00 UTC is 01:30 in India, and 08:00 there is 02:30 UTC.
    const result = skipQuietHours(at('2026-01-10T20:00:00Z'), user('Asia/Kolkata', night));
    expect(result).toEqual(at('2026-01-11T02:30:00Z'));
  });

  it('ends at the right local time when the clocks change', () => {
    // New York moves from 02:00 to 03:00 on 8 March 2026.
    const spring = skipQuietHours(at('2026-03-08T04:00:00Z'), user('America/New_York', night));
    expect(spring).toEqual(at('2026-03-08T12:00:00Z'));
    // And back from 02:00 to 01:00 on 1 November 2026.
    const autumn = skipQuietHours(at('2026-11-01T03:00:00Z'), user('America/New_York', night));
    expect(autumn).toEqual(at('2026-11-01T13:00:00Z'));
  });
});

it('localDate gives the calendar day in the user’s time zone', () => {
  const time = at('2026-01-10T20:00:00Z');
  expect(localDate(time, 'UTC')).toBe('2026-01-10');
  expect(localDate(time, 'Asia/Kolkata')).toBe('2026-01-11');
});

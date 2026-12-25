const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MINUTES_PER_DAY = 24 * 60;

const UNIT_MS = { hours: HOUR, days: DAY, weeks: 7 * DAY };

// A person is "due soon" once less than this share of their time is left.
const SOON_SHARE = 0.2;

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function localMinutes(date, timeZone) {
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return toMinutes(time);
}

// The user's calendar date as YYYY-MM-DD.
export function localDate(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

// Moves a time that falls in quiet hours to the moment they end.
export function skipQuietHours(date, { quietHours, timeZone }) {
  if (!quietHours?.enabled) return date;

  const start = toMinutes(quietHours.start);
  const end = toMinutes(quietHours.end);
  const time = localMinutes(date, timeZone);

  // Quiet hours usually cross midnight, for example 22:00 to 08:00.
  const isQuiet =
    start <= end ? time >= start && time < end : time >= start || time < end;
  if (!isQuiet) return date;

  const wait = (end - time + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const wholeMinute = Math.floor(date.getTime() / MINUTE) * MINUTE;
  const moved = new Date(wholeMinute + wait * MINUTE);

  // If the clocks changed overnight, correct the difference.
  let drift = end - localMinutes(moved, timeZone);
  if (drift > MINUTES_PER_DAY / 2) drift -= MINUTES_PER_DAY;
  if (drift < -MINUTES_PER_DAY / 2) drift += MINUTES_PER_DAY;
  return new Date(moved.getTime() + drift * MINUTE);
}

// Works out how urgently someone needs contact: none, ok, soon or overdue.
// It is calculated on every read, so it can never be out of date.
export function getContactStatus(person, user, now = new Date()) {
  if (!person.rhythm) return { status: 'none', dueAt: null };

  const interval = person.rhythm.every * UNIT_MS[person.rhythm.unit];
  // Someone never contacted is timed from when they were added.
  const since = person.lastContactedAt ?? person.createdAt;
  const dueAt = skipQuietHours(new Date(since.getTime() + interval), user);
  const remaining = dueAt.getTime() - now.getTime();

  let status = 'ok';
  if (remaining <= 0) status = 'overdue';
  else if (remaining < interval * SOON_SHARE) status = 'soon';

  return { status, dueAt };
}

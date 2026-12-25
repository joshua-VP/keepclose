const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

// For example "3 days ago" or "in 2 hours".
export function timeFromNow(value) {
  const difference = new Date(value).getTime() - Date.now();
  const size = Math.abs(difference);

  if (size < MINUTE) return difference < 0 ? 'just now' : 'in a moment';
  if (size < HOUR) return relative.format(Math.trunc(difference / MINUTE), 'minute');
  if (size < DAY) return relative.format(Math.trunc(difference / HOUR), 'hour');
  return relative.format(Math.trunc(difference / DAY), 'day');
}

export function formatDateTime(value) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Takes a calendar day such as 2026-01-31.
export function formatDay(day) {
  return new Date(`${day}T00:00`).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

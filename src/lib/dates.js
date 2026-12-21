// Date helpers. Days are stored by local-date key "YYYY-MM-DD" so a day never
// shifts because of time zones.

export const WEEK_STARTS_ON = 0; // 0 = Sunday, 1 = Monday

const pad = n => String(n).padStart(2, '0');

export function dateKey(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function today() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function startOfWeek(d) {
  const diff = (d.getDay() - WEEK_STARTS_ON + 7) % 7;
  return addDays(d, -diff);
}

export function weekDays(d) {
  const start = startOfWeek(d);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

// The month as an array of weeks, each a 7-day array (padded with days from
// the neighbouring months so every row is a full week).
export function monthWeeks(year, month) {
  const last = new Date(year, month + 1, 0);
  const weeks = [];
  for (let c = startOfWeek(new Date(year, month, 1)); c <= last; c = addDays(c, 7)) {
    weeks.push(weekDays(c));
  }
  return weeks;
}

export function sameDay(a, b) {
  return dateKey(a) === dateKey(b);
}

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

export function orderedWeekdays(list = WEEKDAY_SHORT) {
  return [...list.slice(WEEK_STARTS_ON), ...list.slice(0, WEEK_STARTS_ON)];
}

export function formatLong(d) {
  return `${WEEKDAY_SHORT[d.getDay()]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

export function formatWeekRange(d) {
  const [a, , , , , , b] = weekDays(d);
  const m = x => MONTHS[x.getMonth()].slice(0, 3);
  return a.getMonth() === b.getMonth()
    ? `${m(a)} ${a.getDate()} – ${b.getDate()}`
    : `${m(a)} ${a.getDate()} – ${m(b)} ${b.getDate()}`;
}

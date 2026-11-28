// Opening hours as stored in site settings (see server/src/lib/hours.js):
// seven entries, Sunday first, each { open, close } in whole clinic hours
// (close exclusive, 24 = midnight) or null for closed. Staff edit them in the
// dashboard. A day of { open: 0, close: 24 } is open all day and night.

// Livora is open 24 hours, 7 days a week (since 28 November 2026).
const ALL_DAY = { open: 0, close: 24 };
export const DEFAULT_OPENING_HOURS = [ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY];

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0];
const CLINIC_TIME_ZONE = 'Africa/Lusaka';

const pad = (n) => String(n).padStart(2, '0');
// An opening or closing hour as a time; a closing hour of 24 is midnight, "24:00".
export const formatHour = (h) => (h === 24 ? '24:00' : `${pad(h % 24)}:00`);

const isHour = (h) => Number.isInteger(h) && h >= 0 && h <= 24;
const isDay = (d) => d === null || (typeof d === 'object' && isHour(d.open) && isHour(d.close) && d.open < d.close);

// Open from midnight to midnight.
export const isAllDay = (day) => Boolean(day) && day.open === 0 && day.close === 24;

// Anything that isn't a well-formed week (7 days of whole hours, or null for
// closed) falls back to the defaults rather than reaching the page.
export function normaliseHours(value) {
  return Array.isArray(value) && value.length === 7 && value.every(isDay) ? value : DEFAULT_OPENING_HOURS;
}

// Open around the clock, every day of the week.
export const isOpen247 = (openingHours) => normaliseHours(openingHours).every(isAllDay);

const dayHours = (hours) => (isAllDay(hours) ? '24 hours' : `${formatHour(hours.open)}–${formatHour(hours.close)}`);

// Consecutive days with the same hours, Monday first:
// [{ from: 1, to: 5, hours: { open: 8, close: 17 } }, { from: 6, to: 6, … }, { from: 0, to: 0, hours: null }]
function groupDays(openingHours) {
  const week = normaliseHours(openingHours);
  const groups = [];
  for (const day of WEEK_FROM_MONDAY) {
    const hours = week[day];
    const key = hours ? `${hours.open}-${hours.close}` : 'closed';
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.to = day;
    else groups.push({ key, from: day, to: day, hours });
  }
  return groups;
}

// Rows for an opening-hours table: { days: 'Monday – Friday', hours: '08:00–17:00' },
// or one row, 'Every day' / 'Open 24 hours', when the clinic never closes.
export function hoursRows(openingHours) {
  if (isOpen247(openingHours)) return [{ days: 'Every day', hours: 'Open 24 hours', closed: false }];
  return groupDays(openingHours).map((g) => ({
    days: g.from === g.to ? DAY_NAMES[g.from] : `${DAY_NAMES[g.from]} – ${DAY_NAMES[g.to]}`,
    hours: g.hours ? dayHours(g.hours) : 'Closed',
    closed: !g.hours,
  }));
}

// One line for tight spaces: "Open 24 hours, 7 days a week", or
// "Mon–Fri 08:00–17:00 · Sat 08:00–13:00".
export function hoursSummary(openingHours) {
  if (isOpen247(openingHours)) return 'Open 24 hours, 7 days a week';
  return groupDays(openingHours)
    .filter((g) => g.hours)
    .map((g) => {
      const days = g.from === g.to ? SHORT_DAY_NAMES[g.from] : `${SHORT_DAY_NAMES[g.from]}–${SHORT_DAY_NAMES[g.to]}`;
      return `${days} ${dayHours(g.hours)}`;
    })
    .join(' · ');
}

function clinicClock(now) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, weekday: 'short', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  );
  return { day: SHORT_DAY_NAMES.indexOf(parts.weekday), hour: Number(parts.hour) };
}

// Whether the clinic is open right now (clinic time), with a short label:
// "Open now · 24 hours", "Open now · until 17:00" or "Closed · opens Monday at 08:00".
export function openStatus(openingHours, now = new Date()) {
  const week = normaliseHours(openingHours);
  const { day, hour } = clinicClock(now);
  const today = week[day];
  if (today && hour >= today.open && hour < today.close) {
    if (isOpen247(week) || isAllDay(today)) return { open: true, label: 'Open now · 24 hours' };
    return { open: true, label: `Open now · until ${today.close === 24 ? 'midnight' : formatHour(today.close)}` };
  }
  if (today && hour < today.open) return { open: false, label: `Closed · opens today at ${formatHour(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const next = week[(day + i) % 7];
    if (next) {
      const when = i === 1 ? 'tomorrow' : DAY_NAMES[(day + i) % 7];
      return { open: false, label: `Closed · opens ${when} at ${formatHour(next.open)}` };
    }
  }
  return { open: false, label: 'Closed' };
}

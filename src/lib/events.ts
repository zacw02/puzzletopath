import { getCollection, type CollectionEntry } from 'astro:content';

export type Ev = CollectionEntry<'events'>;

// Hours to add to local time to get UTC, per state. Arizona doesn't use daylight saving.
// When adding a state that does, switch the .ics output to a TZID with a VTIMEZONE block.
export const UTC_OFFSET_HOURS: Record<string, number> = { az: 7 };

/** YYYY-MM-DD of a date parsed from front matter (stored as UTC midnight). */
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export const lastDay = (e: Ev) => isoDay(e.data.endDate ?? e.data.date);

export const dayLabel = (d: Date, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  d.toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });

export const timeLabel = (t?: string) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'a.m.' : 'p.m.'}`;
};

export const whenLabel = (e: Ev) => {
  const { date, endDate, start, end } = e.data;
  const days = endDate && isoDay(endDate) !== isoDay(date) ? `${dayLabel(date)} to ${dayLabel(endDate)}` : dayLabel(date);
  const times = start ? (end ? `${timeLabel(start)} to ${timeLabel(end)}` : timeLabel(start)) : e.data.allDay ? 'All day' : 'See details for times';
  return `${days} · ${times}`;
};

/** Events for a state, soonest first. Pass `fromDay` (YYYY-MM-DD) to drop events that have ended. */
export async function getEvents(state = 'az', fromDay?: string) {
  const all = await getCollection('events', e => e.data.state === state);
  return all
    .filter(e => !fromDay || lastDay(e) >= fromDay)
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime() || (a.data.start ?? '').localeCompare(b.data.start ?? ''));
}

/** Today in Arizona, at build time. Pages also re-check in the browser so a stale build never shows past events. */
export const buildDayAZ = () =>
  new Date(Date.now() - UTC_OFFSET_HOURS.az * 3600e3).toISOString().slice(0, 10);

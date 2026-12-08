import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { UTC_OFFSET_HOURS, isoDay, type Ev } from '../../lib/events';

// One calendar file per event at /events/<state>/<event>.ics, so families can add it to their phone.
export const getStaticPaths: GetStaticPaths = async () => {
  const events = await getCollection('events');
  return events.map(e => ({ params: { slug: e.id }, props: { e } }));
};

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const compact = (day: string) => day.replace(/-/g, '');
const nextDay = (day: string) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return isoDay(d); };
const utcStamp = (day: string, hhmm: string, offset: number) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), h + offset, m));
  return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
};

export const GET: APIRoute = ({ props, site }) => {
  const e = props.e as Ev;
  const d = e.data;
  const offset = UTC_OFFSET_HOURS[d.state] ?? 0;
  const first = isoDay(d.date), last = isoDay(d.endDate ?? d.date);
  const when = d.start
    ? [`DTSTART:${utcStamp(first, d.start, offset)}`, `DTEND:${utcStamp(last, d.end ?? d.start, offset)}`]
    : [`DTSTART;VALUE=DATE:${compact(first)}`, `DTEND;VALUE=DATE:${compact(nextDay(last))}`];
  const where = [d.venue, d.address, d.city].filter(Boolean).join(', ');
  const url = d.link ?? new URL('/events', site).toString();
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Puzzle to Path//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.id.replace(/\//g, '-')}@puzzletopath`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    ...when,
    `SUMMARY:${esc(d.title)}`,
    `LOCATION:${esc(where)}`,
    `DESCRIPTION:${esc((e.body ?? '').trim() + '\n\n' + url)}`,
    `URL:${url}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return new Response(lines.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};

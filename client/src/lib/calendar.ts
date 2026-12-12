import type { Booking } from '../api/types';

type IcsBooking = Pick<Booking, 'id' | 'tickets'> & {
  event: Pick<Booking['event'], 'code' | 'name' | 'venue' | 'startsAt'>;
};

const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000;

const stamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

const escapeText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Builds an RFC 5545 calendar file. Events have no end time, so two hours is assumed. */
export function buildIcs(booking: IcsBooking): string {
  const start = new Date(booking.event.startsAt);
  const end = new Date(start.getTime() + DEFAULT_DURATION_MS);
  const tickets = `${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'}`;
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Doorlist//Event Booking//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:booking-${booking.id}@doorlist`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${escapeText(booking.event.name)}`,
      `LOCATION:${escapeText(booking.event.venue)}`,
      `DESCRIPTION:${escapeText(`${tickets} · booking ${booking.event.code}`)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n') + '\r\n'
  );
}

export function icsFileName(eventName: string): string {
  const slug = eventName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug || 'event'}.ics`;
}

export function downloadIcs(booking: IcsBooking) {
  const blob = new Blob([buildIcs(booking)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = icsFileName(booking.event.name);
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

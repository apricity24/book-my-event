import { describe, expect, it } from 'vitest';
import { buildIcs, icsFileName } from './calendar';

const booking = {
  id: 7,
  tickets: 2,
  event: {
    code: 'JAZZ-RIV-01',
    name: 'Blue Hour: An Evening of Live Jazz',
    venue: 'Riverside Music Hall',
    startsAt: '2026-12-16T19:00:00.000Z',
  },
};

describe('buildIcs', () => {
  const ics = buildIcs(booking);

  it('produces a valid VCALENDAR with CRLF line endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('END:VEVENT');
    expect(ics).not.toMatch(/[^\r]\n/);
  });

  it('writes UTC start and a default two-hour end', () => {
    expect(ics).toContain('DTSTART:20261216T190000Z');
    expect(ics).toContain('DTEND:20261216T210000Z');
  });

  it('includes a stable UID, the title, venue and ticket count', () => {
    expect(ics).toContain('UID:booking-7@doorlist');
    expect(ics).toContain('SUMMARY:Blue Hour: An Evening of Live Jazz');
    expect(ics).toContain('LOCATION:Riverside Music Hall');
    expect(ics).toContain('2 tickets');
  });

  it('escapes commas, semicolons and newlines in text fields', () => {
    const tricky = buildIcs({
      ...booking,
      event: { ...booking.event, name: 'Rock, Paper; Scissors', venue: 'Hall\nB' },
    });
    expect(tricky).toContain('SUMMARY:Rock\\, Paper\\; Scissors');
    expect(tricky).toContain('LOCATION:Hall\\nB');
  });
});

describe('icsFileName', () => {
  it('slugifies the event name', () => {
    expect(icsFileName('Blue Hour: An Evening of Live Jazz!')).toBe(
      'blue-hour-an-evening-of-live-jazz.ics',
    );
  });
});

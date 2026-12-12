import { describe, expect, it } from 'vitest';
import { getAvailability } from './eventStatus';

const base = { startsAt: '2030-06-01T18:00:00.000Z', seatsAvailable: 50, seatsTotal: 100 };
const before = new Date('2030-05-01T00:00:00Z');

describe('getAvailability', () => {
  it('is open when seats remain and the event has not started', () => {
    expect(getAvailability(base, before)).toEqual({
      state: 'open',
      bookable: true,
      label: '50 left',
    });
  });

  it('warns when few seats remain', () => {
    const result = getAvailability({ ...base, seatsAvailable: 4 }, before);
    expect(result).toMatchObject({ state: 'low', bookable: true, label: 'Only 4 left' });
  });

  it('is sold out when no seats remain', () => {
    expect(getAvailability({ ...base, seatsAvailable: 0 }, before)).toMatchObject({
      state: 'sold_out',
      bookable: false,
      label: 'Sold out',
    });
  });

  it('is started once the start time has passed, even with seats left', () => {
    const after = new Date('2030-06-01T18:00:00.000Z');
    expect(getAvailability(base, after)).toMatchObject({
      state: 'started',
      bookable: false,
      label: 'Started',
    });
  });

  it('prefers started over sold out', () => {
    const after = new Date('2030-07-01T00:00:00Z');
    expect(getAvailability({ ...base, seatsAvailable: 0 }, after).state).toBe('started');
  });
});

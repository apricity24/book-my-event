import { describe, expect, it } from 'vitest';
import {
  formatPrice,
  formatShortDate,
  formatTimeRange,
  monthLabel,
  pluralize,
  relativeDay,
} from './format';

describe('formatPrice', () => {
  it('shows whole amounts without decimals', () => {
    expect(formatPrice(35)).toBe('$35');
  });
  it('shows cents when present', () => {
    expect(formatPrice(12.5)).toBe('$12.50');
  });
  it('labels zero as Free', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('pluralize', () => {
  it('handles singular and plural', () => {
    expect(pluralize(1, 'ticket')).toBe('1 ticket');
    expect(pluralize(3, 'ticket')).toBe('3 tickets');
    expect(pluralize(0, 'ticket')).toBe('0 tickets');
  });
});

describe('formatTimeRange', () => {
  it('formats a clock time', () => {
    expect(formatTimeRange('2030-06-01T18:30:00.000Z', 'UTC')).toMatch(/6:30\s?PM/);
  });
});

describe('relativeDay', () => {
  const now = new Date(2030, 5, 10, 12, 0);
  const at = (days: number, hour = 20) => new Date(2030, 5, 10 + days, hour).toISOString();

  it('labels today and tomorrow', () => {
    expect(relativeDay(at(0), now)).toBe('Today');
    expect(relativeDay(at(1), now)).toBe('Tomorrow');
  });
  it('counts days for the next two weeks', () => {
    expect(relativeDay(at(5), now)).toBe('In 5 days');
    expect(relativeDay(at(14), now)).toBe('In 14 days');
  });
  it('returns null when further away or already past', () => {
    expect(relativeDay(at(15), now)).toBeNull();
    expect(relativeDay(at(-1), now)).toBeNull();
  });
});

describe('monthLabel', () => {
  it('formats month and year', () => {
    expect(monthLabel(new Date(2030, 5, 10).toISOString())).toBe('June 2030');
  });
});

describe('formatShortDate', () => {
  it('abbreviates weekday and month', () => {
    expect(formatShortDate(new Date(2030, 5, 10, 12).toISOString())).toBe('Mon, Jun 10, 2030');
  });
});

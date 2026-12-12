import { describe, expect, it } from 'vitest';
import { formatPrice, formatTimeRange, pluralize } from './format';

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

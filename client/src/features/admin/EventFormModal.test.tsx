import { describe, expect, it } from 'vitest';
import { validateEventForm } from './EventFormModal';

const valid = {
  code: 'X-1',
  name: 'Show',
  venue: 'Hall',
  category: 'concert' as const,
  startsAt: '2030-01-01T10:00',
  price: '12.50',
  seats: '40',
  description: '',
};

describe('validateEventForm', () => {
  it('accepts a complete form', () => {
    expect(validateEventForm(valid, true)).toEqual({});
  });

  it('requires the basics', () => {
    const errors = validateEventForm(
      { ...valid, code: '', name: ' ', venue: '', startsAt: '' },
      true,
    );
    expect(Object.keys(errors).sort()).toEqual(['code', 'name', 'startsAt', 'venue']);
  });

  it('rejects negative prices and sub-cent precision', () => {
    expect(validateEventForm({ ...valid, price: '-1' }, true).price).toBeDefined();
    expect(validateEventForm({ ...valid, price: '1.999' }, true).price).toBeDefined();
    expect(validateEventForm({ ...valid, price: '0' }, true).price).toBeUndefined();
  });

  it('requires whole-number seats only when creating', () => {
    expect(validateEventForm({ ...valid, seats: '2.5' }, true).seats).toBeDefined();
    expect(validateEventForm({ ...valid, seats: '' }, false).seats).toBeUndefined();
  });
});

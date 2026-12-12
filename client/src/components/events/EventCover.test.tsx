import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../api/types';
import { EventCover } from './EventCover';

const markup = (category: (typeof CATEGORIES)[number], seed: string) =>
  renderToStaticMarkup(<EventCover category={category} seed={seed} />);

describe('EventCover', () => {
  it('renders deterministic art for the same event', () => {
    expect(markup('concert', 'JAZZ-1')).toBe(markup('concert', 'JAZZ-1'));
  });

  it('varies the composition between events in the same category', () => {
    expect(markup('concert', 'JAZZ-1')).not.toBe(markup('concert', 'ROCK-2'));
  });

  it.each(CATEGORIES)('renders a decorative svg for %s', (category) => {
    const html = markup(category, 'X-1');
    expect(html).toMatch(/^<svg/);
    expect(html).toContain('aria-hidden="true"');
  });

  it('uses a different palette per category', () => {
    expect(markup('concert', 'X')).not.toBe(markup('sports', 'X'));
  });
});

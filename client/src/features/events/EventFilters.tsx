import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORIES, type EventFilters as Filters } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { capitalize } from '../../lib/format';

interface EventFiltersProps {
  filters: Filters;
  onChange: (next: Filters) => void;
}

const hasAdvanced = (f: Filters) => Boolean(f.from || f.to || f.minPrice || f.maxPrice);
export const hasAnyFilter = (f: Filters) => Boolean(f.q || f.category || hasAdvanced(f));

export function EventFilters({ filters, onChange }: EventFiltersProps) {
  const [query, setQuery] = useState(filters.q ?? '');
  const [showMore, setShowMore] = useState(hasAdvanced(filters));

  useEffect(() => setQuery(filters.q ?? ''), [filters.q]);

  useEffect(() => {
    if (query === (filters.q ?? '')) return;
    const timer = setTimeout(() => onChange({ ...filters, q: query }), 300);
    return () => clearTimeout(timer);
  }, [query, filters, onChange]);

  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const priceInvalid =
    filters.minPrice && filters.maxPrice && Number(filters.minPrice) > Number(filters.maxPrice);

  return (
    <section aria-label="Search and filter events" className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search by event, venue or code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11 w-full rounded-md border border-line-strong bg-surface pr-3 pl-9 text-sm placeholder:text-ink-muted focus:border-ink focus:ring-2 focus:ring-ink/10 focus:outline-none"
          />
        </div>
        <Button
          variant="secondary"
          size="lg"
          className="!h-11 !px-3.5"
          aria-expanded={showMore}
          onClick={() => setShowMore((v) => !v)}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          <span className="hidden sm:inline">Filters</span>
        </Button>
      </div>

      <div
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Category"
      >
        {['', ...CATEGORIES].map((category) => {
          const active = (filters.category ?? '') === category;
          return (
            <button
              key={category || 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => set({ category: category as Filters['category'] })}
              className={`shrink-0 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line-strong bg-surface text-ink-soft hover:border-ink'
              }`}
            >
              {category ? capitalize(category) : 'All'}
            </button>
          );
        })}
      </div>

      {showMore && (
        <div className="grid gap-4 rounded-md border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextField
            label="From date"
            type="date"
            value={filters.from ?? ''}
            onChange={(e) => set({ from: e.target.value })}
          />
          <TextField
            label="To date"
            type="date"
            value={filters.to ?? ''}
            min={filters.from}
            onChange={(e) => set({ to: e.target.value })}
          />
          <TextField
            label="Min price ($)"
            type="number"
            min={0}
            inputMode="decimal"
            value={filters.minPrice ?? ''}
            onChange={(e) => set({ minPrice: e.target.value })}
          />
          <TextField
            label="Max price ($)"
            type="number"
            min={0}
            inputMode="decimal"
            value={filters.maxPrice ?? ''}
            onChange={(e) => set({ maxPrice: e.target.value })}
            error={priceInvalid ? 'Max must be at least the min' : undefined}
          />
        </div>
      )}

      {hasAnyFilter(filters) && (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            onChange({});
          }}
          className="inline-flex items-center gap-1 text-sm text-ink-soft underline underline-offset-2 hover:text-ink"
        >
          <X className="size-3.5" aria-hidden />
          Clear all filters
        </button>
      )}
    </section>
  );
}

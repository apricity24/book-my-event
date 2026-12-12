import { LayoutGrid, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORIES, type EventFilters as Filters } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/ui/Field';
import { CATEGORY_ICONS } from '../../lib/category';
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
  const advancedCount = [filters.from, filters.to, filters.minPrice, filters.maxPrice].filter(
    Boolean,
  ).length;

  return (
    <section aria-label="Search and filter events" className="space-y-5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden
          />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search by event, venue or code"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full rounded-lg border border-line-strong bg-surface pr-4 pl-11 text-[15px] shadow-card transition-colors placeholder:text-ink-muted hover:border-ink-muted focus:border-ink focus:ring-[3px] focus:ring-ink/10 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          />
        </div>
        <Button
          variant="secondary"
          size="lg"
          className="!h-12 !px-4"
          aria-expanded={showMore}
          onClick={() => setShowMore((v) => !v)}
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          <span className="hidden sm:inline">Filters</span>
          {advancedCount > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-ink text-[11px] text-paper">
              {advancedCount}
            </span>
          )}
        </Button>
      </div>

      {showMore && (
        <div className="grid gap-4 rounded-lg border border-line bg-surface p-4 shadow-card sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="flex items-end justify-between gap-4 border-b border-line">
        <div className="-mb-px flex gap-1 overflow-x-auto" role="group" aria-label="Category">
          {['', ...CATEGORIES].map((category) => {
            const active = (filters.category ?? '') === category;
            const Icon = category
              ? CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS]
              : LayoutGrid;
            return (
              <button
                key={category || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => set({ category: category as Filters['category'] })}
                className={`flex shrink-0 flex-col items-center gap-1.5 border-b-2 px-3 pt-1 pb-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-ink text-ink'
                    : 'border-transparent text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                <Icon className="size-5" aria-hidden />
                {category ? capitalize(category) : 'All'}
              </button>
            );
          })}
        </div>
        {hasAnyFilter(filters) && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onChange({});
            }}
            className="mb-3 inline-flex shrink-0 items-center gap-1 text-sm text-ink-soft underline underline-offset-2 hover:text-ink"
          >
            <X className="size-3.5" aria-hidden />
            Clear all filters
          </button>
        )}
      </div>
    </section>
  );
}

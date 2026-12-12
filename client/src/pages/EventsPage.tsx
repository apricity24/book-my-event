import { useDocumentTitle } from '../lib/useDocumentTitle';
import { Fragment, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { EventFilters as Filters, EventItem } from '../api/types';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { Button } from '../components/ui/Button';
import { errorMessage } from '../lib/errors';
import { monthLabel, pluralize } from '../lib/format';
import { EventCard } from '../features/events/EventCard';
import { EventFilters, hasAnyFilter } from '../features/events/EventFilters';
import { useEvents } from '../features/events/hooks';

type SortKey = 'date' | 'price-asc' | 'price-desc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'date', label: 'Soonest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

function sortEvents(events: EventItem[], sort: SortKey): EventItem[] {
  if (sort === 'date') return events;
  const direction = sort === 'price-asc' ? 1 : -1;
  return [...events].sort(
    (a, b) => (a.price - b.price) * direction || a.startsAt.localeCompare(b.startsAt),
  );
}

const FILTER_KEYS = ['q', 'category', 'from', 'to', 'minPrice', 'maxPrice'] as const;

function EventGridSkeleton() {
  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading events"
    >
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-44" />
      ))}
    </div>
  );
}

export function EventsPage() {
  useDocumentTitle('Upcoming events');
  const [params, setParams] = useSearchParams();

  const filters = useMemo<Filters>(() => {
    const result: Record<string, string> = {};
    for (const key of FILTER_KEYS) {
      const value = params.get(key);
      if (value) result[key] = value;
    }
    return result as Filters;
  }, [params]);

  const setFilters = useCallback(
    (next: Filters) => {
      const search = new URLSearchParams();
      for (const key of FILTER_KEYS) {
        const value = next[key];
        if (value) search.set(key, value);
      }
      setParams(search, { replace: true });
    },
    [setParams],
  );

  const { data: events, isPending, isError, error, refetch, isFetching } = useEvents(filters);
  const filtered = hasAnyFilter(filters);
  const [sort, setSort] = useState<SortKey>('date');
  const sorted = useMemo(() => sortEvents(events ?? [], sort), [events, sort]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium tracking-wide text-ember uppercase">What's on</p>
        <h1 className="mt-1 text-3xl sm:text-4xl">Upcoming events</h1>
        <p className="mt-2 max-w-xl text-ink-soft">
          Pick something to look forward to. Bookings can be cancelled right up until the event
          starts.
        </p>
      </header>

      <EventFilters filters={filters} onChange={setFilters} />

      <section
        aria-live="polite"
        className={isFetching && !isPending ? 'opacity-70 transition-opacity' : ''}
      >
        {isPending ? (
          <EventGridSkeleton />
        ) : isError ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : events.length === 0 ? (
          <EmptyState
            title={filtered ? 'No events match your filters' : 'No upcoming events yet'}
            message={
              filtered
                ? 'Try a different search, widen the dates or price range, or clear the filters.'
                : 'Check back soon — new events are added regularly.'
            }
            action={
              filtered ? (
                <Button variant="secondary" onClick={() => setFilters({})}>
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">{pluralize(events.length, 'event')}</p>
              <label className="flex items-center gap-2 text-sm text-ink-muted">
                Sort by
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-9 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink focus:border-ink focus:outline-none"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sorted.map((event, index) => (
                <Fragment key={event.id}>
                  {sort === 'date' &&
                    monthLabel(event.startsAt) !==
                      (index > 0 ? monthLabel(sorted[index - 1]!.startsAt) : null) && (
                      <h2 className="col-span-full mt-4 border-b border-line pb-2 text-lg first:mt-0">
                        {monthLabel(event.startsAt)}
                      </h2>
                    )}
                  <EventCard event={event} />
                </Fragment>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

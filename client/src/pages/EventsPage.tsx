import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { EventFilters as Filters } from '../api/types';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { Button } from '../components/ui/Button';
import { errorMessage } from '../lib/errors';
import { pluralize } from '../lib/format';
import { EventCard } from '../features/events/EventCard';
import { EventFilters, hasAnyFilter } from '../features/events/EventFilters';
import { useEvents } from '../features/events/hooks';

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
            <p className="mb-4 text-sm text-ink-muted">{pluralize(events.length, 'event')}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

import { ArrowLeft, CalendarDays, MapPin, ShieldCheck, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { EventCover } from '../components/events/EventCover';
import { Badge } from '../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { SeatMeter } from '../components/ui/SeatMeter';
import { useToast } from '../components/ui/Toast';
import { useBookTickets } from '../features/bookings/hooks';
import { BookingPanel } from '../features/events/BookingPanel';
import { useEvent } from '../features/events/hooks';
import { CATEGORY_ICONS } from '../lib/category';
import { errorMessage } from '../lib/errors';
import { getAvailability } from '../lib/eventStatus';
import {
  capitalize,
  formatLongDate,
  formatPrice,
  formatTimeRange,
  pluralize,
  relativeDay,
} from '../lib/format';
import { useDocumentTitle } from '../lib/useDocumentTitle';

const availabilityTone = {
  open: 'moss',
  low: 'amber',
  sold_out: 'neutral',
  started: 'neutral',
} as const;

export function EventDetailPage() {
  const id = Number(useParams().id);
  const { data: event, isPending, isError, error, refetch } = useEvent(id);
  const toast = useToast();
  const booking = useBookTickets(id);
  useDocumentTitle(event?.name ?? 'Event');

  if (isPending) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading event">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-72" />
        <Skeleton className="h-10 w-2/3" />
      </div>
    );
  }
  if (isError) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return (
        <EmptyState
          title="Event not found"
          message="This event may have been removed."
          action={
            <Link to="/" className="text-sm font-medium underline underline-offset-2">
              Browse events
            </Link>
          }
        />
      );
    }
    return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;
  }

  const availability = getAvailability(event);
  const sold = event.seatsTotal - event.seatsAvailable;
  const CategoryIcon = CATEGORY_ICONS[event.category];
  const soon = availability.state === 'started' ? null : relativeDay(event.startsAt);

  return (
    <div className="space-y-6 pb-16 lg:pb-0">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All events
      </Link>

      <div className="h-56 overflow-hidden rounded-xl border border-line sm:h-80">
        <EventCover category={event.category} seed={event.code} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <article>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft">
              <CategoryIcon className="size-4" aria-hidden />
              {capitalize(event.category)}
            </span>
            <Badge tone={availabilityTone[availability.state]}>{availability.label}</Badge>
          </div>
          <h1 className="font-display mt-4 text-4xl leading-[1.05] sm:text-5xl">{event.name}</h1>

          <dl className="mt-8 divide-y divide-line border-y border-line">
            <div className="flex items-start gap-4 py-4">
              <CalendarDays className="mt-0.5 size-5 text-ink-muted" aria-hidden />
              <div>
                <dt className="sr-only">When</dt>
                <dd className="font-medium">{formatLongDate(event.startsAt)}</dd>
                <dd className="text-sm text-ink-muted">
                  Starts at {formatTimeRange(event.startsAt)}
                  {soon && <span className="font-medium text-ember"> · {soon}</span>}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <MapPin className="mt-0.5 size-5 text-ink-muted" aria-hidden />
              <div>
                <dt className="sr-only">Where</dt>
                <dd className="font-medium">{event.venue}</dd>
              </div>
            </div>
            <div className="flex items-start gap-4 py-4">
              <Ticket className="mt-0.5 size-5 text-ink-muted" aria-hidden />
              <div>
                <dt className="sr-only">Event code</dt>
                <dd className="font-medium">{event.code}</dd>
                <dd className="text-sm text-ink-muted">Event code</dd>
              </div>
            </div>
          </dl>

          <h2 className="mt-10 text-xl">About this event</h2>
          <p className="mt-3 max-w-prose leading-relaxed whitespace-pre-line text-ink-soft">
            {event.description || 'No further details have been provided for this event.'}
          </p>

          <div className="mt-8 flex items-start gap-3 rounded-lg bg-sunken px-4 py-3 text-sm text-ink-soft">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden />
            <p>Free cancellation until the event starts. Seats go straight back on sale.</p>
          </div>
        </article>

        <aside id="book" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line bg-surface p-6 shadow-lift">
            <div className="flex items-baseline justify-between">
              <p className="text-3xl font-semibold tracking-tight">{formatPrice(event.price)}</p>
              <p className="text-sm text-ink-muted">{event.price === 0 ? 'entry' : 'per ticket'}</p>
            </div>
            <div className="mt-4">
              <SeatMeter total={event.seatsTotal} available={event.seatsAvailable} />
              <p className="mt-1.5 text-xs text-ink-muted">
                {pluralize(sold, 'ticket')} booked of {event.seatsTotal}
              </p>
            </div>
            <div className="mt-5 border-t border-line pt-5">
              <BookingPanel
                event={event}
                submitting={booking.isPending}
                error={booking.error ? errorMessage(booking.error) : undefined}
                onConfirm={(tickets) =>
                  booking.mutate(tickets, {
                    onSuccess: (b) =>
                      toast.success(`Booked ${pluralize(b.tickets, 'ticket')}.`, {
                        label: 'View bookings',
                        to: '/bookings',
                      }),
                  })
                }
              />
            </div>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div>
          <p className="text-lg leading-tight font-semibold">{formatPrice(event.price)}</p>
          <p className="text-xs text-ink-muted">{availability.label}</p>
        </div>
        {availability.bookable ? (
          <a
            href="#book"
            className="inline-flex h-11 items-center rounded-md bg-ember px-6 text-[15px] font-medium text-white shadow-card"
          >
            Book tickets
          </a>
        ) : (
          <span className="inline-flex h-11 items-center rounded-md bg-sunken px-6 text-[15px] font-medium text-ink-muted">
            {availability.label}
          </span>
        )}
      </div>
    </div>
  );
}

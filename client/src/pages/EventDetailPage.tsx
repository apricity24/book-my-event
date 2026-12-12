import { ArrowLeft, CalendarDays, Clock, MapPin, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { useToast } from '../components/ui/Toast';
import { BookingPanel } from '../features/events/BookingPanel';
import { useEvent } from '../features/events/hooks';
import { useBookTickets } from '../features/bookings/hooks';
import { errorMessage } from '../lib/errors';
import { getAvailability } from '../lib/eventStatus';
import { CATEGORY_ICONS } from '../lib/category';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { SeatMeter } from '../components/ui/SeatMeter';
import { capitalize, formatLongDate, formatPrice, formatTimeRange, pluralize } from '../lib/format';

export function EventDetailPage() {
  const id = Number(useParams().id);
  const { data: event, isPending, isError, error, refetch } = useEvent(id);
  const toast = useToast();
  const booking = useBookTickets(id);
  useDocumentTitle(event?.name ?? 'Event');

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-64" />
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

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        All events
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <article>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium tracking-wide text-ember uppercase">
              <CategoryIcon className="size-4" aria-hidden />
              {capitalize(event.category)}
            </span>
            <Badge
              tone={
                availability.state === 'low'
                  ? 'amber'
                  : availability.state === 'open'
                    ? 'moss'
                    : 'neutral'
              }
            >
              {availability.label}
            </Badge>
          </div>
          <h1 className="text-3xl sm:text-5xl">{event.name}</h1>

          <dl className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
            {[
              { icon: CalendarDays, label: 'Date', value: formatLongDate(event.startsAt) },
              { icon: Clock, label: 'Starts', value: formatTimeRange(event.startsAt) },
              { icon: MapPin, label: 'Venue', value: event.venue },
              { icon: Ticket, label: 'Event code', value: event.code },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 bg-surface p-4">
                <Icon className="mt-0.5 size-4 text-ink-muted" aria-hidden />
                <div>
                  <dt className="text-xs text-ink-muted">{label}</dt>
                  <dd className="text-sm font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 text-xl">About this event</h2>
          <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-ink-soft">
            {event.description || 'No further details have been provided for this event.'}
          </p>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-line bg-surface p-5">
            <p className="text-xs text-ink-muted">
              {event.price === 0 ? 'Entry' : 'Price per ticket'}
            </p>
            <p className="font-display text-3xl font-semibold">{formatPrice(event.price)}</p>
            <div className="mt-3">
              <SeatMeter total={event.seatsTotal} available={event.seatsAvailable} />
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              {pluralize(sold, 'ticket')} booked of {event.seatsTotal}
            </p>
            <div className="mt-5 border-t border-line pt-5">
              <BookingPanel
                event={event}
                submitting={booking.isPending}
                error={booking.error ? errorMessage(booking.error) : undefined}
                onConfirm={(tickets) =>
                  booking.mutate(tickets, {
                    onSuccess: (b) =>
                      toast.success(
                        `Booked ${pluralize(b.tickets, 'ticket')}. Find them under My bookings.`,
                      ),
                  })
                }
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

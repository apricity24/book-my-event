import { CalendarPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Booking } from '../../api/types';
import { EventCover } from '../../components/events/EventCover';
import { Button } from '../../components/ui/Button';
import { downloadIcs } from '../../lib/calendar';
import {
  capitalize,
  formatDateTime,
  formatShortDate,
  formatPrice,
  formatTimeRange,
  pluralize,
  relativeDay,
} from '../../lib/format';

export type BookingPhase = 'upcoming' | 'past' | 'cancelled';

export function getBookingPhase(booking: Booking, now: Date = new Date()): BookingPhase {
  if (booking.status === 'cancelled') return 'cancelled';
  return new Date(booking.event.startsAt) > now ? 'upcoming' : 'past';
}

const phaseStyle = {
  upcoming: { label: 'Confirmed', dot: 'bg-moss', text: 'text-moss' },
  past: { label: 'Event started', dot: 'bg-ink-muted', text: 'text-ink-muted' },
  cancelled: { label: 'Cancelled', dot: 'bg-ember', text: 'text-ember-dark' },
} as const;

export function BookingRow({
  booking,
  onCancel,
  now,
}: {
  booking: Booking;
  onCancel: (booking: Booking) => void;
  now?: Date;
}) {
  const phase = getBookingPhase(booking, now);
  const style = phaseStyle[phase];
  const soon = phase === 'upcoming' ? relativeDay(booking.event.startsAt, now) : null;
  const muted = phase !== 'upcoming';

  return (
    <li className="flex gap-4 rounded-lg border border-line bg-surface p-3 shadow-card sm:gap-5 sm:p-4">
      <div
        className={`size-20 shrink-0 overflow-hidden rounded-md sm:size-28 ${muted ? 'opacity-60 saturate-50' : ''}`}
      >
        <EventCover category={booking.event.category} seed={booking.event.code} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <p className={`inline-flex items-center gap-1.5 text-xs font-medium ${style.text}`}>
            <span className={`size-1.5 rounded-full ${style.dot}`} aria-hidden />
            <span>{style.label}</span>
            {soon && <span className="text-ember">· {soon}</span>}
          </p>
          <h3 className={`mt-1 truncate text-base leading-snug ${muted ? 'text-ink-soft' : ''}`}>
            <Link to={`/events/${booking.eventId}`} className="hover:underline">
              {booking.event.name}
            </Link>
          </h3>
          <p className="truncate text-sm text-ink-muted">
            {formatShortDate(booking.event.startsAt)} · {formatTimeRange(booking.event.startsAt)}
          </p>
          <p className="truncate text-sm text-ink-muted">
            {capitalize(booking.event.category)} · {booking.event.venue}
          </p>
          <p className="mt-1 hidden text-xs text-ink-muted sm:block">
            Booked {formatDateTime(booking.bookedAt)}
            {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-3">
          <div className="sm:text-right">
            <p
              className={`text-lg font-semibold ${phase === 'cancelled' ? 'text-ink-muted line-through' : ''}`}
            >
              {formatPrice(booking.totalPrice)}
            </p>
            <p className="text-xs text-ink-muted">
              {pluralize(booking.tickets, 'ticket')} × {formatPrice(booking.unitPrice)}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:flex-col sm:items-end">
            {phase === 'upcoming' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => downloadIcs(booking)}
                aria-label={`Add ${booking.event.name} to calendar`}
              >
                <CalendarPlus className="size-4" aria-hidden />
                Add to calendar
              </Button>
            )}
            {booking.canCancel && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => onCancel(booking)}
                aria-label={`Cancel booking for ${booking.event.name}`}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

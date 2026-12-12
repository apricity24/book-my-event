import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Booking } from '../../api/types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { capitalize, formatDateTime, formatPrice, getDateParts, pluralize } from '../../lib/format';

export type BookingPhase = 'upcoming' | 'past' | 'cancelled';

export function getBookingPhase(booking: Booking, now: Date = new Date()): BookingPhase {
  if (booking.status === 'cancelled') return 'cancelled';
  return new Date(booking.event.startsAt) > now ? 'upcoming' : 'past';
}

const phaseBadge = {
  upcoming: { tone: 'moss', label: 'Confirmed' },
  past: { tone: 'neutral', label: 'Event started' },
  cancelled: { tone: 'ember', label: 'Cancelled' },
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
  const date = getDateParts(booking.event.startsAt);
  const badge = phaseBadge[phase];

  return (
    <li className="flex overflow-hidden rounded-md border border-line bg-surface">
      <div
        className={`flex w-[4.5rem] shrink-0 flex-col items-center justify-center border-r border-dashed border-line-strong py-4 text-center sm:w-20 ${phase === 'upcoming' ? 'bg-sunken' : 'bg-paper opacity-70'}`}
        aria-hidden
      >
        <span className="text-[0.7rem] font-semibold tracking-widest text-ember uppercase">
          {date.month}
        </span>
        <span className="font-display text-3xl leading-none font-semibold">{date.day}</span>
        <span className="mt-1 text-xs text-ink-muted">{date.year}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge tone={badge.tone}>{badge.label}</Badge>
            <span className="text-xs text-ink-muted">{capitalize(booking.event.category)}</span>
          </div>
          <h3 className="text-lg leading-snug">
            <Link to={`/events/${booking.eventId}`} className="hover:underline">
              {booking.event.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
            <MapPin className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
            <span className="truncate">{booking.event.venue}</span>
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Booked {formatDateTime(booking.bookedAt)}
            {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
          <div className="sm:text-right">
            <p
              className={`font-display text-xl font-semibold ${phase === 'cancelled' ? 'text-ink-muted line-through' : ''}`}
            >
              {formatPrice(booking.totalPrice)}
            </p>
            <p className="text-xs text-ink-muted">
              {pluralize(booking.tickets, 'ticket')} × {formatPrice(booking.unitPrice)}
            </p>
          </div>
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
    </li>
  );
}

import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import type { EventItem } from '../../api/types';
import { Button } from '../../components/ui/Button';
import { FormError } from '../../components/ui/feedback';
import { getAvailability } from '../../lib/eventStatus';
import { formatPrice, pluralize } from '../../lib/format';

export const MAX_TICKETS_PER_BOOKING = 10;

interface BookingPanelProps {
  event: EventItem;
  onConfirm: (tickets: number) => void;
  submitting?: boolean;
  error?: string;
  now?: Date;
}

export function BookingPanel({ event, onConfirm, submitting, error, now }: BookingPanelProps) {
  const [tickets, setTickets] = useState(1);
  const availability = getAvailability(event, now);
  const max = Math.min(event.seatsAvailable, MAX_TICKETS_PER_BOOKING);
  const count = Math.min(tickets, Math.max(max, 1));

  if (!availability.bookable) {
    return (
      <p className="rounded-lg bg-sunken px-4 py-3 text-sm text-ink-soft">
        {availability.state === 'sold_out'
          ? 'This event is sold out.'
          : 'This event has already started, so bookings are closed.'}
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p id="ticket-count-label" className="text-sm font-medium">
            Tickets
          </p>
          <p className="text-xs text-ink-muted">
            {formatPrice(event.price)} each · {availability.label}
          </p>
        </div>
        <div
          className="flex items-center rounded-lg border border-line-strong bg-surface shadow-card"
          role="group"
          aria-labelledby="ticket-count-label"
        >
          <button
            type="button"
            aria-label="Decrease tickets"
            disabled={count <= 1}
            onClick={() => setTickets(count - 1)}
            className="grid size-10 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-sunken disabled:opacity-30"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <output
            aria-live="polite"
            aria-label="Ticket count"
            className="w-10 text-center text-base font-medium tabular-nums"
          >
            {count}
          </output>
          <button
            type="button"
            aria-label="Increase tickets"
            disabled={count >= max}
            onClick={() => setTickets(count + 1)}
            className="grid size-10 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-sunken disabled:opacity-30"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <dl className="space-y-2 rounded-lg bg-sunken/70 p-4 text-sm">
        <div className="flex justify-between text-ink-soft">
          <dt>
            {pluralize(count, 'ticket')} × {formatPrice(event.price)}
          </dt>
          <dd className="tabular-nums">{formatPrice(count * event.price)}</dd>
        </div>
        <div className="flex justify-between border-t border-line-strong/60 pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(count * event.price)}</dd>
        </div>
      </dl>

      <FormError message={error} />
      <Button
        variant="accent"
        size="lg"
        className="w-full"
        loading={submitting}
        onClick={() => onConfirm(count)}
      >
        Confirm booking
      </Button>
      {event.seatsAvailable > MAX_TICKETS_PER_BOOKING && (
        <p className="text-center text-xs text-ink-muted">
          Up to {MAX_TICKETS_PER_BOOKING} tickets per booking.
        </p>
      )}
    </div>
  );
}

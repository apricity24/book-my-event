import { Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../../api/types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { getAvailability } from '../../lib/eventStatus';
import { capitalize, formatPrice, formatTimeRange, getDateParts } from '../../lib/format';
import { BookTicketsModal } from './BookTicketsModal';

const availabilityTone = {
  open: 'moss',
  low: 'amber',
  sold_out: 'neutral',
  started: 'neutral',
} as const;

export function EventCard({ event, now }: { event: EventItem; now?: Date }) {
  const [booking, setBooking] = useState(false);
  const availability = getAvailability(event, now);
  const date = getDateParts(event.startsAt);

  return (
    <article className="group relative flex overflow-hidden rounded-md border border-line bg-surface transition-colors hover:border-line-strong">
      <div
        className="flex w-[4.5rem] shrink-0 flex-col items-center justify-center border-r border-dashed border-line-strong bg-sunken py-4 text-center sm:w-20"
        aria-hidden
      >
        <span className="text-[0.7rem] font-semibold tracking-widest text-ember uppercase">
          {date.month}
        </span>
        <span className="font-display text-3xl leading-none font-semibold">{date.day}</span>
        <span className="mt-1 text-xs text-ink-muted">{date.weekday}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium tracking-wide text-ink-muted uppercase">
            {capitalize(event.category)}
          </span>
          <Badge tone={availabilityTone[availability.state]}>{availability.label}</Badge>
        </div>

        <h3 className="text-lg leading-snug">
          <Link
            to={`/events/${event.id}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {event.name}
          </Link>
        </h3>

        <ul className="mt-2 space-y-1 text-sm text-ink-soft">
          <li className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
            <span className="truncate">{event.venue}</span>
          </li>
          <li className="flex items-center gap-2">
            <Clock className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
            {formatTimeRange(event.startsAt)}
          </li>
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-xs text-ink-muted">{event.price === 0 ? 'Entry' : 'From'}</p>
            <p className="font-display text-xl leading-none font-semibold">
              {formatPrice(event.price)}
            </p>
          </div>
          <Button
            variant={availability.bookable ? 'primary' : 'secondary'}
            size="sm"
            disabled={!availability.bookable}
            onClick={() => setBooking(true)}
            className="relative z-10"
            aria-label={`Book ${event.name}`}
          >
            {availability.bookable ? 'Book' : availability.label}
          </Button>
        </div>
      </div>

      {booking && <BookTicketsModal event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

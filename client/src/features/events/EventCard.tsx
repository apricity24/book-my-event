import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../../api/types';
import { EventCover } from '../../components/events/EventCover';
import { Button } from '../../components/ui/Button';
import { getAvailability } from '../../lib/eventStatus';
import {
  capitalize,
  formatPrice,
  formatTimeRange,
  getDateParts,
  relativeDay,
} from '../../lib/format';
import { BookTicketsModal } from './BookTicketsModal';

export function EventCard({ event, now }: { event: EventItem; now?: Date }) {
  const [booking, setBooking] = useState(false);
  const availability = getAvailability(event, now);
  const date = getDateParts(event.startsAt);
  const soon = availability.state === 'started' ? null : relativeDay(event.startsAt, now);
  const closed = availability.state === 'sold_out' || availability.state === 'started';

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-card transition-shadow duration-200 hover:shadow-lift">
      <div className="relative aspect-[16/9] overflow-hidden">
        <div
          className={`h-full transition-transform duration-500 group-hover:scale-[1.03] ${closed ? 'opacity-60 saturate-50' : ''}`}
        >
          <EventCover category={event.category} seed={event.code} />
        </div>
        <div
          className="absolute top-3 left-3 flex min-w-11 flex-col items-center rounded-md bg-surface px-2 py-1 text-center shadow-card"
          aria-hidden
        >
          <span className="text-[10px] leading-3 font-semibold tracking-widest text-ember uppercase">
            {date.month}
          </span>
          <span className="text-lg leading-5 font-bold">{date.day}</span>
        </div>
        {closed && (
          <span className="absolute top-3 right-3 rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-paper">
            {availability.label}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-xs text-ink-muted">
          {capitalize(event.category)} · {event.venue}
        </p>
        <h3 className="mt-1 text-[17px] leading-snug">
          <Link
            to={`/events/${event.id}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {event.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink-soft">
          {date.weekday}, {formatTimeRange(event.startsAt)}
          {soon && <span className="font-medium text-ember"> · {soon}</span>}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className="text-sm">
            <span className="font-semibold">{formatPrice(event.price)}</span>
            {!closed && (
              <span
                className={
                  availability.state === 'low' ? 'font-medium text-ember' : 'text-ink-muted'
                }
              >
                {' '}
                · {availability.label}
              </span>
            )}
          </p>
          <Button
            variant="secondary"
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

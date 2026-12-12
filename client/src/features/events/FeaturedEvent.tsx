import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EventItem } from '../../api/types';
import { EventCover } from '../../components/events/EventCover';
import { capitalize, formatPrice, formatTimeRange, getDateParts } from '../../lib/format';

export function FeaturedEvent({ event }: { event: EventItem }) {
  const date = getDateParts(event.startsAt);
  return (
    <Link
      to={`/events/${event.id}`}
      className="group block overflow-hidden rounded-xl border border-line bg-surface shadow-card transition-shadow duration-200 hover:shadow-lift"
    >
      <div className="aspect-[16/8] overflow-hidden">
        <div className="h-full transition-transform duration-500 group-hover:scale-[1.03]">
          <EventCover category={event.category} seed={event.code} />
        </div>
      </div>
      <div className="flex items-end justify-between gap-4 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-ember uppercase">Next up</p>
          <p className="mt-1 truncate text-lg font-semibold">{event.name}</p>
          <p className="mt-0.5 truncate text-sm text-ink-muted">
            {capitalize(event.category)} · {date.weekday}, {date.month} {date.day} ·{' '}
            {formatTimeRange(event.startsAt)} · {event.venue}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-lg font-semibold">{formatPrice(event.price)}</span>
          <span className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

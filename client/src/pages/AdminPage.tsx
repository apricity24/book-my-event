import { useDocumentTitle } from '../lib/useDocumentTitle';
import { Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { EventItem } from '../api/types';
import { EventCover } from '../components/events/EventCover';
import { Badge } from '../components/ui/Badge';
import { SeatMeter } from '../components/ui/SeatMeter';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, FormError, Skeleton } from '../components/ui/feedback';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { AddSeatsModal } from '../features/admin/AddSeatsModal';
import { EventFormModal } from '../features/admin/EventFormModal';
import { useDeleteEvent } from '../features/admin/hooks';
import { useEvents } from '../features/events/hooks';
import { errorMessage } from '../lib/errors';
import { hasStarted } from '../lib/eventStatus';
import { capitalize, formatDateTime, formatPrice } from '../lib/format';

type Dialog = { type: 'create' } | { type: 'edit' | 'seats' | 'delete'; event: EventItem } | null;

function StatStrip({ events }: { events: EventItem[] }) {
  const upcoming = events.filter((e) => !hasStarted(e)).length;
  const capacity = events.reduce((sum, e) => sum + e.seatsTotal, 0);
  const booked = events.reduce((sum, e) => sum + (e.seatsTotal - e.seatsAvailable), 0);
  const stats = [
    { label: 'Events', value: String(events.length) },
    { label: 'Upcoming', value: String(upcoming) },
    { label: 'Seats booked', value: booked.toLocaleString() },
    { label: 'Sold', value: capacity === 0 ? '0%' : `${Math.round((booked / capacity) * 100)}%` },
  ];
  return (
    <dl className="grid grid-cols-2 divide-line overflow-hidden rounded-lg border border-line bg-surface shadow-card sm:grid-cols-4 sm:divide-x">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="border-b border-line px-5 py-4 last:border-b-0 sm:border-b-0"
        >
          <dt className="text-xs text-ink-muted">{stat.label}</dt>
          <dd className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminPage() {
  useDocumentTitle('Manage events');
  const { data: events, isPending, isError, error, refetch } = useEvents({}, true);
  const [dialog, setDialog] = useState<Dialog>(null);
  const remove = useDeleteEvent();
  const toast = useToast();

  const close = () => {
    setDialog(null);
    remove.reset();
  };

  const confirmDelete = (event: EventItem) =>
    remove.mutate(event.id, {
      onSuccess: () => {
        toast.success(`Deleted ${event.name}.`);
        close();
      },
    });

  const actions = (event: EventItem) => (
    <div className="flex items-center gap-0.5">
      {(
        [
          ['edit', 'Edit', Pencil, `Edit ${event.name}`],
          ['seats', 'Add seats', UserPlus, `Add seats to ${event.name}`],
          ['delete', 'Delete', Trash2, `Delete ${event.name}`],
        ] as const
      ).map(([type, title, Icon, label]) => (
        <button
          key={type}
          type="button"
          title={title}
          aria-label={label}
          onClick={() => setDialog({ type, event })}
          className={`grid size-8 place-items-center rounded-md transition-colors hover:bg-sunken ${
            type === 'delete' ? 'text-ember-dark' : 'text-ink-soft hover:text-ink'
          }`}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Manage events</h1>
          <p className="mt-2 text-ink-soft">
            Create events, adjust capacity and keep listings accurate.
          </p>
        </div>
        <Button variant="accent" onClick={() => setDialog({ type: 'create' })}>
          <Plus className="size-4" aria-hidden />
          New event
        </Button>
      </header>

      {events && events.length > 0 && <StatStrip events={events} />}

      {isPending ? (
        <div className="space-y-2" aria-busy="true" aria-label="Loading events">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events yet"
          message="Create your first event to start taking bookings."
          action={
            <Button variant="accent" onClick={() => setDialog({ type: 'create' })}>
              New event
            </Button>
          }
        />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-lg border border-line bg-surface shadow-card lg:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-sunken/60 text-xs tracking-wide text-ink-muted uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Starts</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Seats left</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {events.map((event) => (
                  <tr key={event.id} className="transition-colors hover:bg-paper">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-md">
                          <EventCover category={event.category} seed={event.code} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{event.name}</p>
                          <p className="truncate text-xs text-ink-muted">
                            {event.code} · {capitalize(event.category)} · {event.venue}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatDateTime(event.startsAt)}
                      {hasStarted(event) && (
                        <span className="ml-2 align-middle">
                          <Badge>Past</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{formatPrice(event.price)}</td>
                    <td className="w-44 px-4 py-3 tabular-nums">
                      <span className="font-medium">{event.seatsAvailable}</span>{' '}
                      <span className="text-ink-muted">/ {event.seatsTotal}</span>
                      <div className="mt-1.5 max-w-28">
                        <SeatMeter total={event.seatsTotal} available={event.seatsAvailable} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">{actions(event)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 lg:hidden">
            {events.map((event) => (
              <li
                key={event.id}
                className="rounded-lg border border-line bg-surface p-4 shadow-card"
              >
                <div className="flex items-start gap-3">
                  <div className="size-12 shrink-0 overflow-hidden rounded-md">
                    <EventCover category={event.category} seed={event.code} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{event.name}</p>
                    <p className="text-xs text-ink-muted">
                      {event.code} · {capitalize(event.category)}
                    </p>
                  </div>
                  {hasStarted(event) && <Badge>Past</Badge>}
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  {formatDateTime(event.startsAt)} · {event.venue}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {formatPrice(event.price)} · {event.seatsAvailable} / {event.seatsTotal} seats
                  left
                </p>
                <div className="mt-3 -ml-2 border-t border-line pt-2">{actions(event)}</div>
              </li>
            ))}
          </ul>
        </>
      )}

      {dialog?.type === 'create' && <EventFormModal onClose={close} />}
      {dialog?.type === 'edit' && <EventFormModal event={dialog.event} onClose={close} />}
      {dialog?.type === 'seats' && <AddSeatsModal event={dialog.event} onClose={close} />}
      {dialog?.type === 'delete' && (
        <Modal title="Delete this event?" onClose={close} width="sm">
          <p className="text-sm text-ink-soft">
            <strong className="text-ink">{dialog.event.name}</strong> will be permanently removed.
            Events with booking history cannot be deleted.
          </p>
          <div className="mt-4">
            <FormError message={remove.error ? errorMessage(remove.error) : undefined} />
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={close}>
              Keep event
            </Button>
            <Button
              variant="accent"
              loading={remove.isPending}
              onClick={() => confirmDelete(dialog.event)}
            >
              Delete event
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

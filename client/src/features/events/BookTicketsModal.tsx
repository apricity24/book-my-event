import type { EventItem } from '../../api/types';
import { EventCover } from '../../components/events/EventCover';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { errorMessage } from '../../lib/errors';
import { formatLongDate, formatTimeRange, pluralize } from '../../lib/format';
import { useBookTickets } from '../bookings/hooks';
import { BookingPanel } from './BookingPanel';

export function BookTicketsModal({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const toast = useToast();
  const booking = useBookTickets(event.id);

  const confirm = (tickets: number) =>
    booking.mutate(tickets, {
      onSuccess: (created) => {
        toast.success(`Booked ${pluralize(created.tickets, 'ticket')} for ${event.name}.`, {
          label: 'View bookings',
          to: '/bookings',
        });
        onClose();
      },
    });

  return (
    <Modal title="Book tickets" onClose={onClose} width="sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="size-14 shrink-0 overflow-hidden rounded-lg">
          <EventCover category={event.category} seed={event.code} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold">{event.name}</p>
          <p className="text-sm text-ink-muted">
            {formatLongDate(event.startsAt)} · {formatTimeRange(event.startsAt)}
          </p>
          <p className="truncate text-sm text-ink-muted">{event.venue}</p>
        </div>
      </div>
      <BookingPanel
        event={event}
        onConfirm={confirm}
        submitting={booking.isPending}
        error={booking.error ? errorMessage(booking.error) : undefined}
      />
    </Modal>
  );
}

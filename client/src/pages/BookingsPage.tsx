import { useDocumentTitle } from '../lib/useDocumentTitle';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Booking } from '../api/types';
import { Button } from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton, FormError } from '../components/ui/feedback';
import { Modal } from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { BookingRow, getBookingPhase } from '../features/bookings/BookingRow';
import { useCancelBooking, useMyBookings } from '../features/bookings/hooks';
import { errorMessage } from '../lib/errors';
import { formatPrice, pluralize } from '../lib/format';

type Tab = 'upcoming' | 'history';

export function BookingsPage() {
  useDocumentTitle('My bookings');
  const { data: bookings, isPending, isError, error, refetch } = useMyBookings();
  const cancel = useCancelBooking();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [pending, setPending] = useState<Booking | null>(null);

  const upcoming = bookings?.filter((b) => getBookingPhase(b) === 'upcoming') ?? [];
  const history = bookings?.filter((b) => getBookingPhase(b) !== 'upcoming') ?? [];
  const visible = tab === 'upcoming' ? upcoming : history;

  const closeDialog = () => {
    setPending(null);
    cancel.reset();
  };

  const confirmCancel = () => {
    if (!pending) return;
    cancel.mutate(pending.id, {
      onSuccess: () => {
        toast.success(`Cancelled your booking for ${pending.event.name}.`);
        closeDialog();
      },
    });
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium tracking-wide text-ember uppercase">Your tickets</p>
        <h1 className="mt-1 text-3xl sm:text-4xl">My bookings</h1>
      </header>

      <div role="tablist" aria-label="Booking status" className="flex gap-1 border-b border-line">
        {(
          [
            ['upcoming', 'Upcoming', upcoming.length],
            ['history', 'Past & cancelled', history.length],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium ${
              tab === key
                ? 'border-ember text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {label}
            {bookings && <span className="ml-1.5 text-ink-muted">{count}</span>}
          </button>
        ))}
      </div>

      {isPending ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading bookings">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={tab === 'upcoming' ? 'No upcoming bookings' : 'Nothing here yet'}
          message={
            tab === 'upcoming'
              ? 'When you book tickets, they will show up here.'
              : 'Past and cancelled bookings will appear here.'
          }
          action={
            tab === 'upcoming' ? (
              <Link to="/" className="text-sm font-medium underline underline-offset-2">
                Browse events
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onCancel={setPending} />
          ))}
        </ul>
      )}

      {pending && (
        <Modal title="Cancel this booking?" onClose={closeDialog} width="sm">
          <p className="text-sm text-ink-soft">
            You are cancelling {pluralize(pending.tickets, 'ticket')} for{' '}
            <strong className="text-ink">{pending.event.name}</strong> (
            {formatPrice(pending.totalPrice)}). The seats will be released for other people to book.
          </p>
          <div className="mt-4">
            <FormError message={cancel.error ? errorMessage(cancel.error) : undefined} />
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={closeDialog}>
              Keep booking
            </Button>
            <Button variant="accent" loading={cancel.isPending} onClick={confirmCancel}>
              Cancel booking
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

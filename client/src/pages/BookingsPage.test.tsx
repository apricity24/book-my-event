import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookings';
import type { Booking } from '../api/types';
import { ToastProvider } from '../components/ui/Toast';
import { BookingsPage } from './BookingsPage';

vi.mock('../api/bookings');

const event = { code: 'A', name: 'Jazz Night', venue: 'Hall', category: 'concert' as const };
const make = (overrides: Partial<Booking>): Booking => ({
  id: 1,
  eventId: 1,
  tickets: 2,
  unitPrice: 25,
  totalPrice: 50,
  status: 'confirmed',
  bookedAt: '2030-01-01T10:00:00.000Z',
  cancelledAt: null,
  canCancel: true,
  event: { ...event, startsAt: '2999-01-01T19:00:00.000Z' },
  ...overrides,
});

function renderPage() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <ToastProvider>
          <BookingsPage />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe('BookingsPage', () => {
  it('shows an empty state when there are no bookings', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('No upcoming bookings')).toBeInTheDocument();
  });

  it('shows an error with a retry', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockRejectedValue(new Error('boom'));
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('boom');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('offers Cancel only on bookings that can still be cancelled', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue([
      make({ id: 1, canCancel: true }),
      make({
        id: 2,
        canCancel: false,
        event: { ...event, name: 'Locked', startsAt: '2999-02-01T19:00:00.000Z' },
      }),
    ]);
    renderPage();
    await screen.findByText('Jazz Night');
    expect(screen.getAllByRole('button', { name: /Cancel booking for/ })).toHaveLength(1);
  });

  it('separates cancelled bookings into the history tab', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue([
      make({
        id: 1,
        status: 'cancelled',
        canCancel: false,
        cancelledAt: '2030-01-02T10:00:00.000Z',
      }),
    ]);
    renderPage();
    await screen.findByText('No upcoming bookings');
    await userEvent.click(screen.getByRole('tab', { name: /Past & cancelled/ }));
    const row = screen.getByText('Jazz Night').closest('li')!;
    expect(within(row).getByText('Cancelled')).toBeInTheDocument();
    expect(within(row).queryByRole('button')).not.toBeInTheDocument();
  });

  it('asks for confirmation, then cancels the booking', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue([make({})]);
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue(
      make({ status: 'cancelled', canCancel: false }),
    );
    renderPage();
    await userEvent.click(
      await screen.findByRole('button', { name: /Cancel booking for Jazz Night/ }),
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('2 tickets');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));
    expect(vi.mocked(bookingsApi.cancelBooking).mock.calls[0]?.[0]).toBe(1);
    expect(await screen.findByText(/Cancelled your booking/)).toBeInTheDocument();
  });

  it('keeps the dialog open and shows the server error if cancelling fails', async () => {
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue([make({})]);
    vi.mocked(bookingsApi.cancelBooking).mockRejectedValue(
      new Error('Bookings cannot be cancelled once the event has started'),
    );
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: /Cancel booking for/ }));
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel booking' }),
    );
    expect(await within(screen.getByRole('dialog')).findByRole('alert')).toHaveTextContent(
      'cannot be cancelled',
    );
  });
});

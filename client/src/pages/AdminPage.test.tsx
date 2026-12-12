import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import * as eventsApi from '../api/events';
import type { EventItem } from '../api/types';
import { ToastProvider } from '../components/ui/Toast';
import { AdminPage } from './AdminPage';

vi.mock('../api/events');

const make = (overrides: Partial<EventItem>): EventItem => ({
  id: 1,
  code: 'JAZZ-1',
  name: 'Jazz Night',
  venue: 'Riverside Hall',
  category: 'concert',
  description: 'Live jazz',
  startsAt: '2999-01-01T19:00:00.000Z',
  price: 35,
  seatsTotal: 100,
  seatsAvailable: 60,
  ...overrides,
});

function renderPage() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <ToastProvider>
          <AdminPage />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => vi.resetAllMocks());

describe('AdminPage', () => {
  it('summarises events, seats booked and percentage sold', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([
      make({ id: 1 }),
      make({
        id: 2,
        code: 'OLD-1',
        name: 'Old Show',
        startsAt: '2000-01-01T19:00:00.000Z',
        seatsTotal: 100,
        seatsAvailable: 100,
      }),
    ]);
    renderPage();
    await screen.findAllByText('Jazz Night');
    const stats = document.querySelector('dl') as HTMLElement;
    const read = (label: string) => within(stats).getByText(label).nextElementSibling;
    expect(read('Events')).toHaveTextContent('2');
    expect(read('Upcoming')).toHaveTextContent('1');
    expect(read('Seats booked')).toHaveTextContent('40');
    expect(read('Sold')).toHaveTextContent('20%');
  });

  it('shows an empty state when there are no events', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText('No events yet')).toBeInTheDocument();
  });

  it('offers a retry when loading fails', async () => {
    vi.mocked(eventsApi.searchEvents).mockRejectedValueOnce(new ApiError(500, 'INTERNAL', 'Boom'));
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([make({})]);
    renderPage();
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect((await screen.findAllByText('Jazz Night')).length).toBeGreaterThan(0);
  });

  it('opens the new event form', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([make({})]);
    renderPage();
    await screen.findAllByText('Jazz Night');
    await userEvent.click(screen.getByRole('button', { name: /New event/ }));
    expect(screen.getByRole('dialog', { name: 'New event' })).toBeInTheDocument();
  });

  it('deletes an event after confirmation', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([make({})]);
    vi.mocked(eventsApi.deleteEvent).mockResolvedValue(undefined);
    renderPage();
    await screen.findAllByText('Jazz Night');
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete Jazz Night' })[0]!);
    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(eventsApi.deleteEvent).toHaveBeenCalledWith(1);
    expect(await screen.findByText('Deleted Jazz Night.')).toBeInTheDocument();
  });

  it('explains why an event with bookings cannot be deleted', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([make({})]);
    vi.mocked(eventsApi.deleteEvent).mockRejectedValue(
      new ApiError(409, 'EVENT_HAS_BOOKINGS', 'This event has bookings and cannot be deleted'),
    );
    renderPage();
    await screen.findAllByText('Jazz Night');
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete Jazz Night' })[0]!);
    await userEvent.click(screen.getByRole('button', { name: 'Delete event' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('has bookings');
  });
});

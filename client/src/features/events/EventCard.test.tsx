import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { EventItem } from '../../api/types';
import { ToastProvider } from '../../components/ui/Toast';
import { EventCard } from './EventCard';

const event: EventItem = {
  id: 7,
  code: 'JAZZ-1',
  name: 'Blue Hour',
  venue: 'Riverside Hall',
  category: 'concert',
  description: '',
  startsAt: '2030-06-01T18:00:00.000Z',
  price: 35,
  seatsTotal: 100,
  seatsAvailable: 60,
};
const now = new Date('2030-05-01T00:00:00Z');

const renderCard = (overrides: Partial<EventItem> = {}, at = now) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <ToastProvider>
          <EventCard event={{ ...event, ...overrides }} now={at} />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );

describe('EventCard', () => {
  it('shows name, venue, price and availability with an enabled Book button', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Blue Hour' })).toHaveAttribute('href', '/events/7');
    expect(screen.getByText(/Riverside Hall/)).toBeInTheDocument();
    expect(screen.getByText('$35')).toBeInTheDocument();
    expect(screen.getByText(/60 left/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book Blue Hour' })).toBeEnabled();
  });

  it('warns when only a few seats remain', () => {
    renderCard({ seatsAvailable: 3 });
    expect(screen.getByText(/Only 3 left/)).toBeInTheDocument();
  });

  it('disables booking and says so when sold out', () => {
    renderCard({ seatsAvailable: 0 });
    expect(screen.getByRole('button', { name: 'Book Blue Hour' })).toBeDisabled();
    expect(screen.getAllByText('Sold out').length).toBeGreaterThan(0);
  });

  it('disables booking once the event has started', () => {
    renderCard({}, new Date('2030-06-02T00:00:00Z'));
    expect(screen.getByRole('button', { name: 'Book Blue Hour' })).toBeDisabled();
    expect(screen.getAllByText('Started').length).toBeGreaterThan(0);
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { EventItem } from '../../api/types';
import { BookingPanel } from './BookingPanel';

const event: EventItem = {
  id: 1,
  code: 'X-1',
  name: 'Show',
  venue: 'Hall',
  category: 'concert',
  description: '',
  startsAt: '2030-06-01T18:00:00.000Z',
  price: 20,
  seatsTotal: 50,
  seatsAvailable: 3,
};
const now = new Date('2030-05-01T00:00:00Z');

describe('BookingPanel', () => {
  it('starts at one ticket and shows the total', () => {
    render(<BookingPanel event={event} onConfirm={vi.fn()} now={now} />);
    expect(screen.getByLabelText('Ticket count')).toHaveTextContent('1');
    expect(screen.getByText('Total').nextSibling).toHaveTextContent('$20');
  });

  it('updates the total as tickets change and confirms the chosen count', async () => {
    const onConfirm = vi.fn();
    render(<BookingPanel event={event} onConfirm={onConfirm} now={now} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    expect(screen.getByText('Total').nextSibling).toHaveTextContent('$60');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(onConfirm).toHaveBeenCalledWith(3);
  });

  it('cannot go above the seats available or below one', async () => {
    render(<BookingPanel event={event} onConfirm={vi.fn()} now={now} />);
    expect(screen.getByRole('button', { name: 'Decrease tickets' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase tickets' }));
    expect(screen.getByRole('button', { name: 'Increase tickets' })).toBeDisabled();
  });

  it('explains when the event is sold out and offers no booking button', () => {
    render(<BookingPanel event={{ ...event, seatsAvailable: 0 }} onConfirm={vi.fn()} now={now} />);
    expect(screen.getByText('This event is sold out.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm booking' })).not.toBeInTheDocument();
  });

  it('closes bookings once the event has started', () => {
    render(
      <BookingPanel event={event} onConfirm={vi.fn()} now={new Date('2030-06-02T00:00:00Z')} />,
    );
    expect(screen.getByText(/already started/)).toBeInTheDocument();
  });

  it('shows a booking error from the server', () => {
    render(<BookingPanel event={event} onConfirm={vi.fn()} error="Only 2 seats left" now={now} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Only 2 seats left');
  });
});

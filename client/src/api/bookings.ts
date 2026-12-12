import { api } from './client';
import type { Booking } from './types';

export const bookTickets = (eventId: number, tickets: number) =>
  api<{ booking: Booking }>(`/events/${eventId}/book`, { method: 'POST', body: { tickets } }).then(
    (r) => r.booking,
  );

export const fetchMyBookings = () =>
  api<{ bookings: Booking[] }>('/bookings/me').then((r) => r.bookings);

export const cancelBooking = (id: number) =>
  api<{ booking: Booking }>(`/bookings/${id}/cancel`, { method: 'POST' }).then((r) => r.booking);

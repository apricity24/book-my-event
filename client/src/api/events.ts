import { api } from './client';
import type { EventFilters, EventInput, EventItem } from './types';

export const searchEvents = (filters: EventFilters & { includePast?: boolean }) =>
  api<{ events: EventItem[] }>('/events/search', { query: filters }).then((r) => r.events);

export const fetchEvent = (id: number) =>
  api<{ event: EventItem }>(`/events/${id}`).then((r) => r.event);

export const createEvent = (body: EventInput) =>
  api<{ event: EventItem }>('/events', { method: 'POST', body }).then((r) => r.event);

export const updateEvent = (id: number, body: Partial<Omit<EventInput, 'seats'>>) =>
  api<{ event: EventItem }>(`/events/${id}`, { method: 'PUT', body }).then((r) => r.event);

export const deleteEvent = (id: number) => api<void>(`/events/${id}`, { method: 'DELETE' });

export const addSeats = (id: number, seats: number) =>
  api<{ event: EventItem }>(`/events/${id}/add-seats`, { method: 'POST', body: { seats } }).then(
    (r) => r.event,
  );

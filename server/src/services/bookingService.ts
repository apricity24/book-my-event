import type Database from 'better-sqlite3';
import { AppError } from '../errors/AppError.js';
import type { BookingRecord, BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';

export interface BookingDto {
  id: number;
  eventId: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  canCancel: boolean;
  event: BookingRecord['event'];
}

export function createBookingService(
  db: Database.Database,
  bookings: BookingRepository,
  events: EventRepository,
  now: () => Date,
) {
  const hasStarted = (startsAt: string) => new Date(startsAt) <= now();

  const toDto = (record: BookingRecord): BookingDto => ({
    id: record.id,
    eventId: record.eventId,
    tickets: record.tickets,
    unitPrice: record.unitPriceCents / 100,
    totalPrice: record.totalPriceCents / 100,
    status: record.status,
    bookedAt: record.bookedAt,
    cancelledAt: record.cancelledAt,
    canCancel: record.status === 'confirmed' && !hasStarted(record.event.startsAt),
    event: record.event,
  });

  /**
   * IMMEDIATE transactions take SQLite's write lock up front, so concurrent
   * bookings (even from other connections) are serialised and cannot oversell.
   */
  const inWriteTransaction = <T>(work: () => T): T => db.transaction(work).immediate();

  return {
    book(userId: number, eventId: number, tickets: number): BookingDto {
      return inWriteTransaction(() => {
        const event = events.findById(eventId);
        if (!event) throw AppError.notFound('Event not found');
        if (hasStarted(event.startsAt)) {
          throw AppError.conflict('EVENT_STARTED', 'This event has already started');
        }
        if (!events.reserveSeats(eventId, tickets)) {
          throw AppError.conflict(
            'INSUFFICIENT_SEATS',
            event.seatsAvailable === 0
              ? 'This event is sold out'
              : `Only ${event.seatsAvailable} seat${event.seatsAvailable === 1 ? '' : 's'} left for this event`,
          );
        }
        return toDto(
          bookings.create({
            userId,
            eventId,
            tickets,
            unitPriceCents: event.priceCents,
            totalPriceCents: event.priceCents * tickets,
            bookedAt: now().toISOString(),
          }),
        );
      });
    },

    listForUser(userId: number): BookingDto[] {
      return bookings.listByUser(userId).map(toDto);
    },

    cancel(userId: number, bookingId: number): BookingDto {
      return inWriteTransaction(() => {
        const booking = bookings.findById(bookingId);
        if (!booking) throw AppError.notFound('Booking not found');
        if (booking.userId !== userId) {
          throw AppError.forbidden('You can only cancel your own bookings');
        }
        if (booking.status === 'cancelled') {
          throw AppError.conflict('ALREADY_CANCELLED', 'This booking has already been cancelled');
        }
        if (hasStarted(booking.event.startsAt)) {
          throw AppError.conflict(
            'EVENT_STARTED',
            'Bookings cannot be cancelled once the event has started',
          );
        }
        bookings.markCancelled(bookingId, now().toISOString());
        events.releaseSeats(booking.eventId, booking.tickets);
        return toDto(bookings.findById(bookingId)!);
      });
    },
  };
}

export type BookingService = ReturnType<typeof createBookingService>;

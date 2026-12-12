import { SqliteError } from 'better-sqlite3';
import { AppError } from '../errors/AppError.js';
import type { EventRecord, EventRepository } from '../repositories/eventRepository.js';
import type {
  CreateEventInput,
  SearchEventsInput,
  UpdateEventInput,
} from '../validation/eventSchemas.js';

export interface EventDto {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  description: string;
  startsAt: string;
  price: number;
  seatsTotal: number;
  seatsAvailable: number;
}

export const toCents = (price: number) => Math.round(price * 100);

export const toEventDto = (event: EventRecord): EventDto => ({
  id: event.id,
  code: event.code,
  name: event.name,
  venue: event.venue,
  category: event.category,
  description: event.description,
  startsAt: event.startsAt,
  price: event.priceCents / 100,
  seatsTotal: event.seatsTotal,
  seatsAvailable: event.seatsAvailable,
});

const isUniqueViolation = (error: unknown) =>
  error instanceof SqliteError && error.code === 'SQLITE_CONSTRAINT_UNIQUE';

export function createEventService(events: EventRepository, now: () => Date) {
  const requireEvent = (id: number): EventRecord => {
    const event = events.findById(id);
    if (!event) throw AppError.notFound('Event not found');
    return event;
  };

  const codeTaken = (code: string) =>
    AppError.conflict('EVENT_CODE_TAKEN', `An event with code "${code}" already exists`);

  const assertInFuture = (startsAt: string) => {
    if (new Date(startsAt) <= now()) {
      throw AppError.badRequest('startsAt: Event must start in the future', {
        startsAt: 'Event must start in the future',
      });
    }
  };

  return {
    list(): EventDto[] {
      return events.search({ startingAfter: now().toISOString() }).map(toEventDto);
    },

    search(input: SearchEventsInput): EventDto[] {
      return events
        .search({
          text: input.q,
          name: input.name,
          venue: input.venue,
          category: input.category,
          from: input.from,
          to: input.to,
          minPriceCents: input.minPrice === undefined ? undefined : toCents(input.minPrice),
          maxPriceCents: input.maxPrice === undefined ? undefined : toCents(input.maxPrice),
          startingAfter: input.includePast ? undefined : now().toISOString(),
        })
        .map(toEventDto);
    },

    get(id: number): EventDto {
      return toEventDto(requireEvent(id));
    },

    create(input: CreateEventInput): EventDto {
      assertInFuture(input.startsAt);
      try {
        return toEventDto(
          events.create({
            code: input.code,
            name: input.name,
            venue: input.venue,
            category: input.category,
            description: input.description,
            startsAt: input.startsAt,
            priceCents: toCents(input.price),
            seatsTotal: input.seats,
          }),
        );
      } catch (error) {
        if (isUniqueViolation(error)) throw codeTaken(input.code);
        throw error;
      }
    },

    update(id: number, input: UpdateEventInput): EventDto {
      requireEvent(id);
      if (input.startsAt) assertInFuture(input.startsAt);
      const { price, ...rest } = input;
      try {
        const updated = events.update(id, {
          ...rest,
          ...(price === undefined ? {} : { priceCents: toCents(price) }),
        });
        return toEventDto(updated!);
      } catch (error) {
        if (isUniqueViolation(error)) throw codeTaken(input.code ?? '');
        throw error;
      }
    },

    addSeats(id: number, seats: number): EventDto {
      requireEvent(id);
      return toEventDto(events.addSeats(id, seats)!);
    },

    remove(id: number): void {
      requireEvent(id);
      if (events.hasBookings(id)) {
        throw AppError.conflict(
          'EVENT_HAS_BOOKINGS',
          'This event has booking history and cannot be deleted',
        );
      }
      events.delete(id);
    },
  };
}

export type EventService = ReturnType<typeof createEventService>;

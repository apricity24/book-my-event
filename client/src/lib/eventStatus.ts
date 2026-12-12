export type AvailabilityState = 'open' | 'low' | 'sold_out' | 'started';

export interface Availability {
  state: AvailabilityState;
  bookable: boolean;
  label: string;
}

interface Schedulable {
  startsAt: string;
  seatsAvailable: number;
}

const LOW_STOCK_THRESHOLD = 10;

export function hasStarted(event: Pick<Schedulable, 'startsAt'>, now: Date = new Date()): boolean {
  return new Date(event.startsAt) <= now;
}

export function getAvailability(
  event: Schedulable & { seatsTotal: number },
  now: Date = new Date(),
): Availability {
  if (hasStarted(event, now)) return { state: 'started', bookable: false, label: 'Started' };
  if (event.seatsAvailable <= 0) return { state: 'sold_out', bookable: false, label: 'Sold out' };
  if (event.seatsAvailable <= LOW_STOCK_THRESHOLD) {
    return { state: 'low', bookable: true, label: `Only ${event.seatsAvailable} left` };
  }
  return { state: 'open', bookable: true, label: `${event.seatsAvailable} left` };
}

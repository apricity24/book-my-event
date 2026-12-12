export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export const CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'workshop',
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EventItem {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  startsAt: string;
  price: number;
  seatsTotal: number;
  seatsAvailable: number;
}

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: Category;
  description: string;
  startsAt: string;
  price: number;
  seats: number;
}

export interface EventFilters {
  q?: string;
  category?: Category | '';
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  eventId: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  canCancel: boolean;
  event: Pick<EventItem, 'code' | 'name' | 'venue' | 'category' | 'startsAt'>;
}

export interface AuthResponse {
  user: User;
  token: string;
}

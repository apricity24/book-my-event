import { z } from 'zod';
import { EVENT_CATEGORIES } from '../db/schema.js';

const hasAtMostTwoDecimals = (value: number) =>
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

const price = z
  .number('Price must be a number')
  .min(0, 'Price cannot be negative')
  .refine(hasAtMostTwoDecimals, 'Price can have at most two decimal places');

const futureDate = z.iso
  .datetime({ offset: true, message: 'Enter a valid date and time' })
  .transform((value) => new Date(value).toISOString());

const eventFields = {
  code: z.string().trim().min(1, 'Event code is required').max(30),
  name: z.string().trim().min(1, 'Name is required').max(120),
  venue: z.string().trim().min(1, 'Venue is required').max(120),
  category: z.enum(EVENT_CATEGORIES, 'Choose a valid category'),
  description: z.string().trim().max(2000),
  startsAt: futureDate,
  price,
};

export const createEventSchema = z.object({
  ...eventFields,
  description: eventFields.description.default(''),
  seats: z.number('Seats must be a number').int('Seats must be a whole number').min(0),
});

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update');

export const addSeatsSchema = z.object({
  seats: z
    .number('Seats must be a number')
    .int('Seats must be a whole number')
    .min(1, 'Add at least one seat'),
});

const dateBoundary = (edge: 'start' | 'end') =>
  z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a valid date')
    .transform((value) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return edge === 'start' ? `${value}T00:00:00.000Z` : `${value}T23:59:59.999Z`;
      }
      return new Date(value).toISOString();
    });

export const searchEventsSchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.enum(EVENT_CATEGORIES).optional(),
  from: dateBoundary('start').optional(),
  to: dateBoundary('end').optional(),
  minPrice: z.coerce.number('minPrice must be a number').min(0).optional(),
  maxPrice: z.coerce.number('maxPrice must be a number').min(0).optional(),
  includePast: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

export const idParamSchema = z.coerce
  .number('Id must be a number')
  .int('Id must be a whole number')
  .positive('Id must be positive');

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsInput = z.infer<typeof searchEventsSchema>;

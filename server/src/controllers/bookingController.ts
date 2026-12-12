import type { Request, Response } from 'express';
import { requireUser } from '../middleware/auth.js';
import type { BookingService } from '../services/bookingService.js';
import { bookTicketsSchema } from '../validation/bookingSchemas.js';
import { idParamSchema } from '../validation/eventSchemas.js';
import { parse } from '../validation/validate.js';

export function createBookingController(bookings: BookingService) {
  return {
    book(req: Request, res: Response) {
      const { tickets } = parse(bookTicketsSchema, req.body);
      const booking = bookings.book(
        requireUser(req).id,
        parse(idParamSchema, req.params.id),
        tickets,
      );
      res.status(201).json({ booking });
    },
    listMine(req: Request, res: Response) {
      res.json({ bookings: bookings.listForUser(requireUser(req).id) });
    },
    cancel(req: Request, res: Response) {
      const booking = bookings.cancel(requireUser(req).id, parse(idParamSchema, req.params.id));
      res.json({ booking });
    },
  };
}

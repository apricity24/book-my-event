import { Router, type RequestHandler } from 'express';
import type { createBookingController } from '../controllers/bookingController.js';

export function createBookingRouter(
  controller: ReturnType<typeof createBookingController>,
  authenticate: RequestHandler,
) {
  const router = Router();
  router.use(authenticate);
  router.get('/me', controller.listMine);
  router.post('/:id/cancel', controller.cancel);
  return router;
}

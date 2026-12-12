import { Router, type RequestHandler } from 'express';
import type { createEventController } from '../controllers/eventController.js';

export function createEventRouter(
  controller: ReturnType<typeof createEventController>,
  authenticate: RequestHandler,
  adminOnly: RequestHandler,
) {
  const router = Router();
  router.use(authenticate);
  router.get('/', controller.list);
  router.get('/search', controller.search);
  router.post('/', adminOnly, controller.create);
  router.get('/:id', controller.get);
  router.put('/:id', adminOnly, controller.update);
  router.delete('/:id', adminOnly, controller.remove);
  router.post('/:id/add-seats', adminOnly, controller.addSeats);
  return router;
}

import type { Request, Response } from 'express';
import type { EventService } from '../services/eventService.js';
import {
  addSeatsSchema,
  createEventSchema,
  idParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from '../validation/eventSchemas.js';
import { parse } from '../validation/validate.js';

export function createEventController(events: EventService) {
  const idOf = (req: Request) => parse(idParamSchema, req.params.id);

  return {
    list(_req: Request, res: Response) {
      res.json({ events: events.list() });
    },
    search(req: Request, res: Response) {
      res.json({ events: events.search(parse(searchEventsSchema, req.query)) });
    },
    get(req: Request, res: Response) {
      res.json({ event: events.get(idOf(req)) });
    },
    create(req: Request, res: Response) {
      res.status(201).json({ event: events.create(parse(createEventSchema, req.body)) });
    },
    update(req: Request, res: Response) {
      res.json({ event: events.update(idOf(req), parse(updateEventSchema, req.body)) });
    },
    addSeats(req: Request, res: Response) {
      const { seats } = parse(addSeatsSchema, req.body);
      res.json({ event: events.addSeats(idOf(req), seats) });
    },
    remove(req: Request, res: Response) {
      events.remove(idOf(req));
      res.status(204).end();
    },
  };
}

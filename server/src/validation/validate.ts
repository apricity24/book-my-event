import type { ZodType } from 'zod';
import { AppError } from '../errors/AppError.js';

/** Parses untrusted input with a Zod schema, turning failures into a 400 AppError. */
export function parse<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  const first = Object.entries(fields)[0];
  const message = first
    ? first[0] === '_'
      ? first[1]
      : `${first[0]}: ${first[1]}`
    : 'Invalid input';
  throw AppError.badRequest(message, fields);
}

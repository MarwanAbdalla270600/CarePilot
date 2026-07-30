import type { ErrorHandler } from "hono";
import { ZodError } from "zod";
import { HttpError } from "../lib/http-error";
import { fail } from "../lib/response";

/** Central error handler: translates thrown errors into the `{ data, error }` envelope. */
export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof HttpError) {
    return c.json(fail(err.code, err.message, err.details), err.statusCode as 400 | 401 | 404 | 409);
  }

  if (err instanceof ZodError) {
    return c.json(fail("VALIDATION_ERROR", "Invalid request data", err.flatten()), 400);
  }

  console.error("Unhandled error:", err);
  return c.json(fail("INTERNAL_ERROR", "An unexpected error occurred"), 500);
};

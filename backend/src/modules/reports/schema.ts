import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

export const dateRangeQuerySchema = z.object({
  dateFrom: isoDate,
  dateTo: isoDate,
});

export type DateRangeQuery = z.infer<typeof dateRangeQuerySchema>;

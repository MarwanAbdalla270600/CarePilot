/**
 * Bun.sql parses Postgres `date` columns into native JS `Date` objects. Re-using a fetched
 * `Date` directly as a query parameter serializes via `Date.prototype.toString()` (locale
 * format), which Postgres's `date` parser rejects — always normalize to "YYYY-MM-DD" first,
 * both when returning rows up to services and when writing a fetched date back in a query.
 */
export function toDateOnlyString(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value);
}

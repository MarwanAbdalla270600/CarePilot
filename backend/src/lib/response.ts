export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiEnvelope<T> {
  data: T | null;
  error: ApiErrorBody | null;
}

/** Wraps a successful payload in the standard `{ data, error }` response envelope. */
export function ok<T>(data: T): ApiEnvelope<T> {
  return { data, error: null };
}

/** Wraps an error in the standard `{ data, error }` response envelope. */
export function fail(code: string, message: string, details?: unknown): ApiEnvelope<null> {
  return { data: null, error: { code, message, details } };
}

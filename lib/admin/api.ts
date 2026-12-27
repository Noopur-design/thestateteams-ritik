/** An answer of the server that is no success. `message` can be shown as it is. */
export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
    readonly details?: unknown,
  ) {
    super(message);
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** For routes that act once: the same key again gives the same answer, and does nothing twice */
  key?: string;
  signal?: AbortSignal;
  /** The tab may be closing: the browser finishes the request anyway, if it is small enough */
  isLast?: boolean;
};
export type Answer<T> = { data: T; meta: { next?: string | null } };

const TIMEOUT = 20_000;

/** Asks our own server, e.g. api("auth/me"). See docs/openapi.json for all routes. */
export async function api<T = undefined>(path: string, { method = "GET", body, key, signal, isLast }: Options = {}): Promise<Answer<T>> {
  const text = body === undefined ? undefined : JSON.stringify(body);
  let response: Response;
  try {
    response = await fetch(`/api/v1/${path}`, {
      method,
      headers: { ...(body !== undefined && { "Content-Type": "application/json" }), ...(key && { "Idempotency-Key": key }) },
      body: text,
      // Browsers refuse more than 64 KB here
      keepalive: isLast && new Blob([text ?? ""]).size < 60_000,
      signal: AbortSignal.any([AbortSignal.timeout(TIMEOUT), ...(signal ? [signal] : [])]),
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiFailure(0, "offline", "The server cannot be reached. Please check your internet connection.");
  }
  if (response.status === 204) return { data: undefined as T, meta: {} };
  const answer = await response.json().catch(() => null);
  if (response.ok && answer) return { data: answer.data, meta: answer.meta ?? {} };
  const { code, message, fields, details } = answer?.error ?? {};
  throw new ApiFailure(response.status, code ?? "internal", message ?? "Something went wrong. Please try again.", fields, details);
}

/** All pages of a list. `size` is how many come at once. */
export async function apiAll<T>(path: string, size = 200): Promise<T[]> {
  const list: T[] = [];
  for (let cursor: string | null | undefined = ""; cursor !== null && cursor !== undefined;) {
    const { data, meta }: Answer<T[]> = await api<T[]>(`${path}?limit=${size}${cursor && `&cursor=${encodeURIComponent(cursor)}`}`);
    list.push(...data);
    cursor = meta.next;
  }
  return list;
}

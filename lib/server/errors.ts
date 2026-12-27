import "server-only";

type Extra = { fields?: Record<string, string>; headers?: Record<string, string>; details?: unknown };

/** An answer that is no success. The message is written for the person in front of the screen. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly extra: Extra = {},
  ) {
    super(message);
  }
}
export const badRequest = (message: string, code = "bad_request") => new ApiError(400, code, message);
export const notLoggedIn = (message = "Please log in.") => new ApiError(401, "not_logged_in", message);
export const forbidden = (message = "Your account may not do this.", code = "forbidden") => new ApiError(403, code, message);
export const notFound = (message = "This does not exist any more.") => new ApiError(404, "not_found", message);
export const conflict = (message: string, code = "conflict", details?: unknown) => new ApiError(409, code, message, { details });
export const invalid = (message: string, fields?: Record<string, string>) => new ApiError(422, "invalid", message, { fields });
export const tooMany = (seconds: number, message = "That was too often. Please wait a little and try again.") =>
  new ApiError(429, "too_many_requests", message, { headers: { "Retry-After": String(Math.max(1, Math.ceil(seconds))) } });
export const unavailable = (message: string, code = "unavailable") => new ApiError(503, code, message, { headers: { "Retry-After": "30" } });

/** No connection, or it was lost: 08… and 57P0… come from PostgreSQL, the others from the network */
const isUnreachable = (code: string, message: string) =>
  /^(08...|57P0.|57014|53300|ECONN\w+|ETIMEDOUT|EPIPE|ENOTFOUND|EAI_AGAIN)$/.test(code) ||
  /timeout exceeded when trying to connect|Connection terminated|Query read timeout|not queryable/.test(message);

/** What went wrong in the database, without its words */
export function fromDatabase(error: unknown): ApiError | undefined {
  const { code = "", message = "" } = (error ?? {}) as { code?: string; message?: string };
  if (code === "23505") return conflict("This exists already.", "exists");
  if (code === "23503") return conflict("Something that belongs to this does not exist any more.");
  if (["23514", "22P02", "22003", "22007", "22008", "22021", "22P05"].includes(code)) return invalid("A value is not possible here.");
  if (["40001", "40P01", "55P03"].includes(code)) return conflict("Somebody else changed this at the same moment. Please try again.");
  if (isUnreachable(code, message)) return unavailable("The database did not answer in time. Please try again.");
  return undefined;
}

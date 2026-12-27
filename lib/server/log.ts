import "server-only";

type Fields = Record<string, unknown>;
type Level = "info" | "warn" | "error";

/** Never in a log: what opens an account, and what belongs to a person */
const HIDDEN = /password|token|secret|cookie|authorization|code$|email|phone|contact|address|account|gstin|pan$|ip$/i;

const clean = (value: unknown, depth = 0): unknown => {
  if (value instanceof Error) return { name: value.name, message: value.message, code: (value as { code?: string }).code, stack: value.stack };
  if (!value || typeof value !== "object") return value;
  if (depth > 4) return "[deep]";
  if (Array.isArray(value)) return value.slice(0, 20).map((entry) => clean(entry, depth + 1));
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, HIDDEN.test(key) ? "[hidden]" : clean(entry, depth + 1)]));
};

const write = (level: Level, message: string, fields: Fields) =>
  console[level](JSON.stringify({ level, time: new Date().toISOString(), message, ...(clean(fields) as Fields) }));

/** One line of JSON for each event, which the hosting collects. `with()` adds fields to every line, e.g. the id of the request. */
export const makeLog = (base: Fields = {}) => ({
  info: (message: string, fields: Fields = {}) => write("info", message, { ...base, ...fields }),
  warn: (message: string, fields: Fields = {}) => write("warn", message, { ...base, ...fields }),
  error: (message: string, fields: Fields = {}) => write("error", message, { ...base, ...fields }),
  with: (fields: Fields) => makeLog({ ...base, ...fields }),
});
export type Log = ReturnType<typeof makeLog>;
export const log = makeLog();

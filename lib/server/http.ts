import "server-only";
import { after } from "next/server";
import { z } from "zod";
import { canOpen, canWrite } from "@/lib/admin/policy";
import type { Area } from "@/lib/admin/types";
import { decrypt, encrypt, hashToken, isSame } from "./crypto";
import { db as pool, sql, type Db } from "./db";
import { env, isLive } from "./env";
import { ApiError, badRequest, conflict, forbidden, fromDatabase, invalid, notLoggedIn, unavailable } from "./errors";
import { limit, networkOf, type Limit } from "./limits";
import { log as root, type Log } from "./log";
import { userOf, type User } from "./sessions";

/**
 * Who may call a route. There is no default: a route without `access` does not compile, and tests/api/routes.test.ts checks that
 * every route is made with route().
 */
export type Access =
  /** Everybody */
  | "public"
  /** Password was right, second step may be missing */
  | "pending"
  /** Logged in, also before the second step was set up */
  | "session"
  /** A scheduled job of the hosting */
  | "job"
  /** Logged in, with a role that may open this part of the panel, or change it. Of several parts, one is enough. */
  | { area: Area | readonly Area[]; write?: boolean };

type Spec<B, Q, P, A extends Access> = {
  /** For the logs and the documentation, e.g. "auth.login" */
  name: string;
  /** One line for the documentation */
  about: string;
  access: A;
  body?: z.ZodType<B>;
  query?: z.ZodType<Q>;
  params?: z.ZodType<P>;
  limits?: Limit[];
  /** In bytes. JSON bodies are 64 KB at most unless this says something else. */
  maxBody?: number;
  /**
   * The request has to carry an Idempotency-Key. Everything runs in one transaction together with that key, so a request that
   * arrives twice acts once and gets the same answer.
   */
  isOnce?: boolean;
  /** For public routes that also do something without a database. There are no limits then, and `db` cannot be used. */
  worksInDemo?: boolean;
};

export type Context<B, Q, P, A extends Access> = {
  request: Request;
  body: B;
  query: Q;
  params: P;
  user: A extends "public" | "job" ? null : User;
  /** With `isOnce` this is the transaction */
  db: Db;
  log: Log;
  requestId: string;
  ip: string;
};

type Meta = Record<string, unknown>;
/** An answer with more than its data. Headers may be pairs, because one answer can set two cookies. */
export class Reply {
  constructor(
    readonly data: unknown,
    readonly options: { status?: number; headers?: Record<string, string> | [string, string][]; meta?: Meta } = {},
  ) {}
}
export const reply = (data: unknown, options?: Reply["options"]) => new Reply(data, options);

/** For work that the visitor does not have to wait for */
export function afterwards(work: () => Promise<unknown>) {
  const safely = () => work().catch((error) => root.error("Work after the answer failed", { error }));
  try {
    after(safely);
  } catch {
    // Outside of a request, e.g. in a test
    void safely();
  }
}

/** The address of the caller. Only a proxy that we know may tell it, because everybody can send such a header. */
export function ipOf(request: Request) {
  if (env.isOnVercel) return request.headers.get("x-real-ip") ?? "unknown";
  const hops = (request.headers.get("x-forwarded-for") ?? "").split(",").map((hop) => hop.trim());
  return (env.trustedProxies && hops.at(-env.trustedProxies)) || "unknown";
}

/** Browsers say where a request comes from. Another site must not act in the name of somebody who is logged in here. */
function checkOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  if ((site && site !== "same-origin") || (origin && (!URL.canParse(origin) || new URL(origin).host !== host)))
    throw forbidden("This request came from another website.", "wrong_origin");
}

const MAX_BODY = 64 * 1024;
const MAX_DEPTH = 12;
const isTooDeep = (value: unknown, left = MAX_DEPTH): boolean =>
  !!value && typeof value === "object" && (!left || Object.values(value).some((entry) => isTooDeep(entry, left - 1)));

async function readBody(request: Request, max: number) {
  if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) throw new ApiError(415, "not_json", "Please send JSON.");
  const tooLarge = () => new ApiError(413, "too_large", "This is too large.");
  if (Number(request.headers.get("content-length") ?? 0) > max) throw tooLarge();
  const chunks: Uint8Array[] = [];
  let size = 0;
  // The header may lie, so the bytes are counted as well
  for await (const chunk of (request.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > max) throw tooLarge();
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8");
  try {
    const value: unknown = JSON.parse(text);
    if (isTooDeep(value)) throw new Error("too deep");
    return { text, value };
  } catch {
    throw badRequest("This is no valid JSON.", "not_json");
  }
}

function check<T>(schema: z.ZodType<T> | undefined, value: unknown): T {
  if (!schema) return undefined as T;
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields = Object.fromEntries(result.error.issues.slice(0, 20).map(({ path, message }) => [path.join(".") || "request", message]));
  throw invalid("Please check what you entered.", fields);
}

async function letIn(request: Request, access: Access): Promise<User | null> {
  if (access === "public") return null;
  if (access === "job") {
    const sent = request.headers.get("authorization") ?? "";
    if (!env.cronSecret || !isSame(sent, `Bearer ${env.cronSecret}`)) throw notLoggedIn("This is only for scheduled jobs.");
    return null;
  }
  const user = await userOf(pool, request);
  if (!user) throw notLoggedIn();
  if (access === "pending") return user;
  if (user.state === "pending") throw new ApiError(401, "code_missing", "Please type the code from your authenticator app.");
  if (access === "session") return user;
  // An owner can do everything, so a password alone is not enough
  if (user.role === "owner" && !user.hasMfa) throw forbidden("Please set up the second step of the login first.", "mfa_needed");
  const isAllowed = access.write ? canWrite : canOpen;
  if (![access.area].flat().some((area) => isAllowed(user.role, area))) throw forbidden();
  return user;
}

const KEY = /^[\w-]{16,64}$/;
/**
 * Runs the work once for each key. A second request waits for the first one and gets its answer. The answer is kept encrypted,
 * because it may have personal data or a link in it that opens an account.
 */
async function once(name: string, who: string, request: Request, text: string, work: (db: Db) => Promise<Reply>) {
  const sent = request.headers.get("idempotency-key") ?? "";
  if (!KEY.test(sent)) throw badRequest("The header Idempotency-Key is missing.", "key_missing");
  const key = `${name}:${who}:${sent}`;
  // The path belongs to it: some routes have no body, only an id in their address
  const hash = hashToken(`${new URL(request.url).pathname}\n${text}`);
  return pool.transaction(async (db) => {
    const isNew = await db.run(sql`insert into idempotency_keys (key, request_hash) values (${key}, ${hash}) on conflict do nothing`);
    if (!isNew) {
      const old = await db.first<{ request_hash: Buffer; answer: string | null }>(sql`select request_hash, answer from idempotency_keys where key = ${key}`);
      if (!old?.answer) throw conflict("This request is still being worked on.", "in_progress");
      if (!old.request_hash.equals(hash)) throw conflict("This Idempotency-Key was used for something else.", "key_used");
      const { data, options } = JSON.parse(decrypt(old.answer, key)) as Reply;
      return reply(data, options);
    }
    const result = await work(db);
    const answer = encrypt(JSON.stringify({ data: result.data ?? null, options: result.options }), key);
    await db.run(sql`update idempotency_keys set answer = ${JSON.stringify(answer)} where key = ${key}`);
    return result;
  });
}

const messageOf = (error: unknown) => {
  if (error instanceof ApiError) return error;
  return fromDatabase(error) ?? new ApiError(500, "internal", "Something went wrong on our side. Please try again.");
};

type Handler<B, Q, P, A extends Access> = (context: Context<B, Q, P, A>) => Promise<unknown>;
type Segment = { params: Promise<Record<string, string | string[] | undefined>> };

/**
 * One route of the API. Checks who is asking, how often and with what, and gives every answer the same form:
 * `{ data, meta? }` or `{ error: { code, message, fields?, requestId } }`.
 */
export function route<B = undefined, Q = undefined, P = undefined, const A extends Access = Access>(spec: Spec<B, Q, P, A>, handler: Handler<B, Q, P, A>) {
  const respond = async (request: Request, segment?: Segment): Promise<Response> => {
    const started = performance.now();
    // proxy.ts sets this header, whatever a visitor sends. Uploads to our own server do not pass there, so theirs does not count.
    const sentId = new URL(request.url).pathname.endsWith("/file") ? "" : (request.headers.get("x-request-id") ?? "");
    const requestId = /^[\w:-]{8,100}$/.test(sentId) ? sentId : crypto.randomUUID();
    let log = root.with({ requestId, route: spec.name, method: request.method });
    let response: Response;
    try {
      const isDemo = !isLive();
      if (isDemo && !spec.worksInDemo) throw unavailable("There is no database yet, so there is only the demo.", "not_connected");
      if (!isDemo && (!env.secret || env.secret.length < 32)) throw unavailable("The setting APP_SECRET is missing or too short.", "not_configured");
      if (request.method !== "GET" && spec.access !== "job") checkOrigin(request);
      const ip = ipOf(request);
      for (const rule of spec.limits ?? []) if (rule.by === "ip" && !isDemo) await limit(pool, `${spec.name}:ip:${rule.per}`, networkOf(ip), rule);
      const user = await letIn(request, spec.access);
      if (user) log = log.with({ user: user.id });
      for (const rule of spec.limits ?? []) if (rule.by === "user" && user) await limit(pool, `${spec.name}:user:${rule.per}`, user.id, rule);
      const params = check(spec.params, await segment?.params);
      const query = check(spec.query, Object.fromEntries(new URL(request.url).searchParams));
      const sent = spec.body ? await readBody(request, spec.maxBody ?? MAX_BODY) : { text: "", value: undefined };
      const body = check(spec.body, sent.value);

      const work = async (db: Db) => {
        const result = await handler({ request, body, query, params, user: user as Context<B, Q, P, A>["user"], db, log, requestId, ip });
        return result instanceof Reply ? result : reply(result);
      };
      const { data, options } = spec.isOnce ? await once(spec.name, user?.id ?? ip, request, sent.text, work) : await work(pool);
      response =
        data === undefined || data === null
          ? new Response(null, { status: options.status ?? 204, headers: options.headers })
          : Response.json({ data, ...(options.meta && { meta: options.meta }) }, { status: options.status ?? 200, headers: options.headers });
    } catch (error) {
      const { status, code, message, extra } = messageOf(error);
      if (status >= 500) log.error("The request failed", { error });
      response = Response.json(
        { error: { code, message, ...(extra.fields && { fields: extra.fields }), ...(extra.details !== undefined && { details: extra.details }), requestId } },
        { status, headers: extra.headers },
      );
    }
    response.headers.set("X-Request-Id", requestId);
    if (!response.headers.has("Cache-Control")) response.headers.set("Cache-Control", "no-store");
    log.info("request", { status: response.status, ms: Math.round(performance.now() - started) });
    return response;
  };
  return Object.assign(respond, { spec });
}

/** For lists: `?limit=50&cursor=…`. Never more than 200 at once. */
export const pageQuery = z.strictObject({ limit: z.coerce.number().int().min(1).max(200).default(50), cursor: z.string().max(200).optional() });
/** The place after which the next page starts: when it was made, and its id for those of the same moment */
export const cursorOf = ({ createdAt, id }: { createdAt: string; id: string }) => Buffer.from(JSON.stringify([createdAt, id])).toString("base64url");
const place = z.tuple([z.iso.datetime(), z.string().max(64)]);
export function readCursor(cursor: string | undefined) {
  if (!cursor) return undefined;
  try {
    const [createdAt, id] = place.parse(JSON.parse(Buffer.from(cursor, "base64url").toString()));
    return { createdAt, id };
  } catch {
    throw badRequest("This page does not exist.", "bad_cursor");
  }
}
/** Cuts one row too many off a list, which says that there is another page */
export const asPage = <T extends { createdAt: string; id: string }>(rows: T[], size: number) =>
  reply(rows.slice(0, size), { meta: { next: rows.length > size ? cursorOf(rows[size - 1]) : null } });

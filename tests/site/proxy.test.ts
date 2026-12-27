import { NextRequest } from "next/server";
import { afterAll, beforeEach, expect, test, vi } from "vitest";
import config from "@/next.config";
import { config as proxyConfig, proxy } from "@/proxy";
import { forgetSwitch } from "@/lib/server/site/kill-switch";
import { PUT } from "@/app/api/v1/uploads/[id]/file/route";
import { POST } from "@/app/api/v1/contact/route";
import { call, closeDb, db, sql } from "../helpers";

beforeEach(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  forgetSwitch();
  await db.run(sql`delete from site_parts`);
});
afterAll(closeDb);

const ask = (path: string, headers: Record<string, string> = {}) => proxy(new NextRequest(`https://clipbomber.test${path}`, { headers }));
const isClosed = async (path: string, headers?: Record<string, string>) =>
  !!(await ask(path, headers)).headers.get("x-middleware-rewrite")?.endsWith("/offline");
const turn = async (isOffline: boolean, state = "live") => {
  await db.run(sql`
    insert into site_parts (state, key, value) values (${state}, 'switches', ${JSON.stringify({ isOffline })})
    on conflict (state, key) do update set value = excluded.value`);
  forgetSwitch();
};

test("the kill switch closes every page, and nothing else", async () => {
  expect(await isClosed("/")).toBe(false);
  await turn(true);
  for (const path of ["/", "/pricing", "/services/podcast-clipping", "/does-not-exist", "/administration", "/apicture"])
    expect(await isClosed(path), path).toBe(true);
  for (const path of ["/admin", "/admin/kill-switch", "/api/health", "/api/v1/auth/login", "/robots.txt", "/sitemap.xml"])
    expect(await isClosed(path), path).toBe(false);
  await turn(false);
  expect(await isClosed("/")).toBe(false);
});

test("a draft does not close the site", async () => {
  await turn(true, "draft");
  expect(await isClosed("/")).toBe(false);
});

test("the preview in the panel stays open", async () => {
  await turn(true);
  expect(await isClosed("/", { cookie: "__Host-clipbomber=something" })).toBe(false);
  expect(await isClosed("/", { cookie: "other=something" })).toBe(true);
});

test("many visitors at once cost one question", async () => {
  const first = vi.spyOn(db, "first");
  await Promise.all(Array.from({ length: 20 }, () => ask("/")));
  await ask("/pricing");
  expect(first).toHaveBeenCalledOnce();
});

test("without an answer of the database the site stays on, and nobody waits long", async () => {
  await turn(true);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(db, "first").mockReturnValueOnce(new Promise(() => {}));
  const started = Date.now();
  expect(await isClosed("/")).toBe(false);
  expect(Date.now() - started).toBeLessThan(1_500);
  forgetSwitch();
  vi.spyOn(db, "first").mockRejectedValueOnce(new Error("down"));
  expect(await isClosed("/")).toBe(false);
});

test("while the site is off it stays off, also when an answer does not come", async () => {
  await turn(true);
  vi.useFakeTimers({ toFake: ["Date"] });
  expect(await isClosed("/")).toBe(true);
  vi.setSystemTime(Date.now() + 6_000);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(db, "first").mockRejectedValueOnce(new Error("down"));
  expect(await isClosed("/")).toBe(true);
  vi.useRealTimers();
});

test("on Vercel the answer comes from the cache, and the database can sleep", async () => {
  vi.stubEnv("VERCEL", "1");
  forgetSwitch();
  const first = vi.spyOn(db, "first");
  const fetched = vi.fn(async (_address: URL) => Response.json({ isOffline: true }));
  vi.stubGlobal("fetch", fetched);
  expect(await isClosed("/pricing")).toBe(true);
  expect(String(fetched.mock.calls[0][0])).toBe("https://clipbomber.test/site-state");
  expect(first).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

test("a visitor cannot put a nonce into the cached pages", async () => {
  const { headers } = await ask("/pricing", { "content-security-policy": "script-src 'nonce-EVIL'" });
  expect(headers.get("x-middleware-override-headers")).not.toContain("content-security-policy");
});

test("without a database nothing is asked", async () => {
  await turn(true);
  vi.stubEnv("DATABASE_URL", "");
  const first = vi.spyOn(db, "first");
  expect(await isClosed("/")).toBe(false);
  expect(first).not.toHaveBeenCalled();
});

test("every request gets an id that the visitor cannot choose", async () => {
  const response = await ask("/api/v1/site", { "x-request-id": "chosen-by-visitor" });
  const id = response.headers.get("x-request-id");
  expect(id).toMatch(/^[0-9a-f-]{36}$/);
  // What the route gets to see
  expect(response.headers.get("x-middleware-request-x-request-id")).toBe(id);
  expect((await ask("/")).headers.get("x-request-id")).not.toBe(id);
});

test("a route takes over the id of the proxy, but not where the proxy does not run", async () => {
  const headers = { "x-request-id": "chosen-by-visitor" };
  expect((await call(POST, { method: "POST", path: "/api/v1/contact", body: {}, headers })).error.requestId).toBe("chosen-by-visitor");
  const path = "/api/v1/uploads/1/file";
  expect(new RegExp(`^${proxyConfig.matcher[0]}$`).test(path)).toBe(false);
  expect((await call(PUT, { method: "PUT", path, headers })).error.requestId).toMatch(/^[0-9a-f-]{36}$/);
});

test("scripts in the panel need a nonce, a new one each time", async () => {
  const policyOf = async () => (await ask("/admin")).headers.get("content-security-policy")!;
  const [first, second] = [await policyOf(), await policyOf()];
  expect(first).toMatch(/script-src 'self' 'nonce-[\w+/=]{20,}' 'strict-dynamic';/);
  expect(first).not.toBe(second);
  expect(first).not.toMatch(/script-src[^;]*'unsafe-(inline|eval)'/);
  expect((await ask("/")).headers.get("content-security-policy")).toBeNull();
});

test("everything has security headers", async () => {
  const rules = await config.headers!();
  const headers = Object.fromEntries(rules.find(({ source }) => source === "/:path*")!.headers.map(({ key, value }) => [key, value]));
  expect(headers).toMatchObject({
    "Strict-Transport-Security": expect.stringMatching(/^max-age=\d{8}/),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": expect.any(String),
    "Permissions-Policy": expect.stringContaining("camera=()"),
    "Cross-Origin-Opener-Policy": "same-origin",
  });
  const policy = headers["Content-Security-Policy"];
  expect(policy).toContain("frame-ancestors 'self'");
  expect(policy).toContain("object-src 'none'");
  expect(policy).not.toContain("unsafe-eval");
  // The only other places that the site may talk to
  expect([...new Set(policy.match(/https:[^ ;]+/g))].sort()).toEqual([
    "https://*.public.blob.vercel-storage.com",
    "https://i.ytimg.com",
    "https://www.youtube-nocookie.com",
  ]);
  expect(config.poweredByHeader).toBe(false);
});

test("files and uploads to our own server do not pass here", () => {
  const matcher = new RegExp(`^${proxyConfig.matcher[0]}$`);
  for (const path of ["/", "/pricing", "/admin/videos", "/api/v1/uploads", "/api/v1/uploads/1/complete", "/api/v1/uploads/1/fil%65", "/robots.txt"])
    expect(matcher.test(path), path).toBe(true);
  for (const path of [
    "/_next/static/a.js",
    "/assets/clips/a.mp4",
    "/images/a.webp",
    "/files/a.mp4",
    "/favicon.ico",
    "/api/v1/uploads/1/file",
    "/api/v1/changes",
  ])
    expect(matcher.test(path), path).toBe(false);
});

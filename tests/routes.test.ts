import { randomUUID } from "node:crypto";
import { globSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { canOpen, canWrite } from "@/lib/admin/policy";
import type { Area, Role } from "@/lib/admin/types";
import { apiRoutes, methods } from "./api-routes";
import { call, closeDb, login } from "./helpers";

const roles: Role[] = ["owner", "editor", "accounts", "viewer"];
let routes: Awaited<ReturnType<typeof apiRoutes>>;
beforeAll(async () => {
  // Nothing here may reach another service
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.error()),
  );
  routes = await apiRoutes();
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await closeDb();
});

/** Everybody can call these, so a new one is a decision and not an accident */
const open = ["auth.forgot", "auth.link", "auth.link.check", "auth.login", "auth.setup", "contact.send"];

/** Which part of the panel an address belongs to */
const areas: Record<string, Area> = {
  site: "site",
  uploads: "site",
  clients: "office",
  enquiries: "office",
  papers: "office",
  business: "office",
  users: "system",
  versions: "system",
};
/** What more than one part needs. The history shows each role only its own lines, and every single change is checked again, see below. */
const shared: Record<string, Area[]> = {
  "site.read": ["site", "office"],
  "audit.list": ["site", "office", "system"],
  "changes.run": ["site", "office", "system"],
};
const areasOf = ({ area }: { area: Area | readonly Area[] }) => [area].flat();

/** POST that makes nothing new, or that does no harm when it arrives twice */
const repeatable = [
  "auth.forgot",
  "auth.link",
  "auth.link.check",
  "auth.login",
  "auth.logout",
  "auth.mfa",
  "auth.mfa.disable",
  "auth.mfa.enable",
  "auth.mfa.setup",
  "auth.password",
  "auth.setup",
  // Has the submissionId of the form for this
  "contact.send",
  "uploads.complete",
];

test("every handler is made with route()", () => {
  expect(routes.length).toBeGreaterThan(20);
  for (const { file, method, handler } of routes) {
    expect(methods, `${file} exports ${method}`).toContain(method);
    expect(handler.spec?.access, `${method} in ${file}`).toBeDefined();
    expect(handler.spec.about, `${method} in ${file}`).toMatch(/\w/);
  }
  const names = routes.map(({ handler }) => handler.spec.name);
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
});

test("outside of v1 there are only routes for the hosting, for files, and the page of the kill switch", () => {
  expect(globSync("app/**/route.ts", { exclude: ["app/api/v1/**"] }).sort()).toEqual([
    "app/api/cron/daily/route.ts",
    "app/api/health/route.ts",
    "app/api/ready/route.ts",
    "app/files/[name]/route.ts",
    "app/offline/route.ts",
    "app/site-state/route.ts",
  ]);
  expect(readFileSync("app/api/cron/daily/route.ts", "utf8")).toMatch(/access: "job"/);
});

test("only a few routes are open to everybody", () => {
  expect(
    routes
      .filter(({ handler }) => handler.spec.access === "public")
      .map(({ handler }) => handler.spec.name)
      .sort(),
  ).toEqual(open);
});

test("each address belongs to one part of the panel, and changing needs the right to change", () => {
  for (const { path, method, handler } of routes) {
    const { access, name } = handler.spec;
    if (typeof access !== "object") continue;
    expect(areasOf(access), name).toEqual(shared[name] ?? [areas[path.split("/")[3]]]);
    expect(!!access.write, name).toBe(method !== "GET");
  }
});

test("everything that is sent has a form that refuses more than it knows", () => {
  for (const { method, handler } of routes) {
    const { body, name, params, query } = handler.spec;
    if (method === "GET") expect(body, name).toBeUndefined();
    for (const schema of [body, params, query])
      if (schema) expect(schema.safeParse({ "something-else": 1 }).success, `${name} takes unknown fields`).toBe(false);
  }
});

test("everything that is made can arrive twice", () => {
  const posts = routes.filter(({ method }) => method === "POST").map(({ handler }) => handler.spec);
  expect(
    posts
      .filter(({ isOnce }) => !isOnce)
      .map(({ name }) => name)
      .sort(),
  ).toEqual(repeatable);
});

/** The address with ids that nobody has, and a body that no form takes, so that a route that lets somebody in still does nothing */
const visit = ({ path, method, handler }: (typeof routes)[number], cookie?: string) => {
  const params = Object.fromEntries([...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => [name, randomUUID() as string]));
  return call(handler, { method, path, params, cookie, body: handler.spec.body && { "something-else": 1 } });
};

test("without a session nothing opens", async () => {
  for (const route of routes) {
    if (route.handler.spec.access === "public") continue;
    expect((await visit(route)).status, route.handler.spec.name).toBe(401);
  }
});

test.each(roles)("the role %s opens what the policy says, and nothing else", async (role) => {
  for (const route of routes) {
    const { access, name } = route.handler.spec;
    if (typeof access !== "object") continue;
    const { cookie } = await login(role);
    const { status, error } = await visit(route, cookie);
    const may = areasOf(access).some((area) => (access.write ? canWrite : canOpen)(role, area));
    if (may) expect([401, 403], `${name} for ${role}: ${error?.message}`).not.toContain(status);
    else expect([status, error?.code], `${name} for ${role}`).toEqual([403, "forbidden"]);
  }
});

test.each(roles)("in a list of changes, the role %s can only do its own", async (role) => {
  const { handler } = routes.find((route) => route.handler.spec.name === "changes.run")!;
  const changes: [Area, object][] = [
    ["site", { type: "site.discard", note: "" }],
    ["office", { type: "client.delete", id: "nobody", note: "" }],
    ["system", { type: "business.save", fields: { legalName: "Somebody else" }, note: "" }],
  ];
  for (const [area, change] of changes) {
    const { cookie } = await login(role);
    const { status } = await call(handler, { method: "POST", cookie, body: { operations: [change], versions: {} } });
    if (canWrite(role, area)) expect([401, 403, 422, 500], JSON.stringify(change)).not.toContain(status);
    else expect(status, JSON.stringify(change)).toBe(403);
  }
});

test("an owner without a second step and a half finished login open nothing", async () => {
  const { cookie } = await login("owner", { hasMfa: false });
  for (const route of routes) {
    if (typeof route.handler.spec.access !== "object") continue;
    expect((await visit(route, cookie)).error?.code, route.handler.spec.name).toBe("mfa_needed");
  }
});

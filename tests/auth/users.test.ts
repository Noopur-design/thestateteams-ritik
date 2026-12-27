import { afterAll, beforeEach, expect, test, vi } from "vitest";
import type { Role } from "@/lib/admin/types";
import { GET as me } from "@/app/api/v1/auth/me/route";
import { DELETE as removeMfa } from "@/app/api/v1/users/[id]/mfa/route";
import { POST as makeLink } from "@/app/api/v1/users/[id]/link/route";
import { DELETE as remove, PATCH as change } from "@/app/api/v1/users/[id]/route";
import { GET as list, POST as invite } from "@/app/api/v1/users/route";
import { call, closeDb, db, sql } from "../helpers";
import { events, newEmail, person, stubFetch, withSecondStep } from "./helpers";

// Each test counts the owners, so it starts without anybody
beforeEach(async () => {
  stubFetch();
  await db.run(sql`delete from users`);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await closeDb();
});

const patch = (cookie: string, id: string, body: object) => call(change, { method: "PATCH", cookie, params: { id }, body });
const drop = (cookie: string, id: string) => call(remove, { method: "DELETE", cookie, params: { id } });
const activeOwners = async () => (await db.rows(sql`select id from users where role = 'owner' and is_active and deleted_at is null`)).length;

test("only owners change the team, viewers may look, and the others see nothing", async () => {
  const target = await person("viewer");
  const answers = async (role: Role) => {
    const { cookie } = await person(role);
    const calls = [
      call(list, { cookie }),
      call(invite, { method: "POST", cookie, body: { name: "New Person", email: newEmail(), role: "owner" } }),
      patch(cookie, target.id, { name: "Other Name" }),
      call(makeLink, { method: "POST", cookie, params: { id: target.id } }),
      call(removeMfa, { method: "DELETE", cookie, params: { id: target.id } }),
      drop(cookie, target.id),
    ];
    const statuses = [];
    for (const answer of calls) statuses.push((await answer).status);
    return statuses;
  };
  expect(await answers("viewer")).toEqual([200, 403, 403, 403, 403, 403]);
  expect(await answers("editor")).toEqual([403, 403, 403, 403, 403, 403]);
  expect(await answers("accounts")).toEqual([403, 403, 403, 403, 403, 403]);
  expect((await call(list)).status).toBe(401);
});

test("the list has pages and gives nothing secret away", async () => {
  const { cookie } = await person("owner");
  // All of them at the same moment, which is where pages go wrong
  await db.run(sql`insert into users (email, name, role) select 'many-' || n || '@example.com', 'Person ' || n, 'viewer' from generate_series(1, 7) n`);
  const seen = [];
  let cursor: string | null = "";
  do {
    const { data, meta }: Awaited<ReturnType<typeof call>> = await call(list, { cookie, path: `/api/v1/users?limit=3${cursor && `&cursor=${cursor}`}` });
    expect(data.length).toBeLessThanOrEqual(3);
    seen.push(...data);
    cursor = meta.next;
  } while (cursor);
  expect(new Set(seen.map(({ id }) => id)).size).toBe(8);
  expect(Object.keys(seen[0]).sort()).toEqual(["createdAt", "email", "hasMfa", "hasPassword", "id", "isActive", "name", "role"]);
  expect((await call(list, { cookie, path: "/api/v1/users?limit=1000" })).status).toBe(422);
});

test("a new role logs the person out, and nobody can send more than what may be changed", async () => {
  const owner = await person("owner");
  const other = await person("editor");
  expect((await patch(owner.cookie, other.id, { name: "Better Name" })).data.name).toBe("Better Name");
  expect((await call(me, { cookie: other.cookie })).status).toBe(200);
  expect((await patch(owner.cookie, other.id, { role: "viewer" })).data.role).toBe("viewer");
  expect((await call(me, { cookie: other.cookie })).status).toBe(401);
  for (const body of [{}, { email: newEmail() }, { password_hash: "x" }, { role: "king" }, { isActive: "yes" }, { name: "" }])
    expect((await patch(owner.cookie, other.id, body)).status).toBe(422);
  expect((await patch(owner.cookie, crypto.randomUUID(), { name: "Nobody" })).status).toBe(404);
  expect((await events("users.changed")).at(-1)).toMatchObject({ author: "Test owner", text: "Changed Better Name in the team: the role to viewer" });
});

test("switching off and removing end sessions at once, and a removed address can come back", async () => {
  const owner = await person("owner");
  const other = await person("editor");
  await withSecondStep(other.cookie);
  await patch(owner.cookie, other.id, { isActive: false });
  expect((await call(me, { cookie: other.cookie })).status).toBe(401);
  expect((await call(makeLink, { method: "POST", cookie: owner.cookie, params: { id: other.id } })).error.code).toBe("inactive");

  const third = await person("accounts");
  expect((await drop(owner.cookie, third.id)).status).toBe(200);
  expect((await call(me, { cookie: third.cookie })).status).toBe(401);
  expect((await drop(owner.cookie, third.id)).status).toBe(404);
  const row = await db.first(sql`select email, password_hash, mfa_secret from users where id = ${third.id}`);
  expect(row).toEqual({ email: `${third.id}@removed.invalid`, password_hash: null, mfa_secret: null });
  const again = await call(invite, { method: "POST", cookie: owner.cookie, body: { name: "Back Again", email: third.email, role: "editor" } });
  expect(again.status).toBe(201);
});

test("the last owner who can log in stays", async () => {
  const owner = await person("owner");
  // An owner who has not opened the invitation yet cannot help anybody
  const { data } = await call(invite, { method: "POST", cookie: owner.cookie, body: { name: "Second Owner", email: newEmail(), role: "owner" } });
  expect((await patch(owner.cookie, owner.id, { role: "editor" })).error.code).toBe("last_owner");
  expect((await patch(owner.cookie, owner.id, { isActive: false })).error.code).toBe("own_account");
  expect((await drop(owner.cookie, owner.id)).error.code).toBe("own_account");
  await db.run(sql`update users set password_hash = 'x' where id = ${data.person.id}`);
  expect((await patch(owner.cookie, owner.id, { role: "editor" })).status).toBe(200);
  expect(await activeOwners()).toBe(1);
});

test("two owners who act against each other at the same moment leave one", async () => {
  for (let round = 0; round < 8; round++) {
    await db.run(sql`delete from users`);
    const [a, b] = [await person("owner"), await person("owner")];
    const answers = await Promise.all(
      round % 2 ? [drop(a.cookie, b.id), drop(b.cookie, a.id)] : [patch(a.cookie, b.id, { role: "viewer" }), patch(b.cookie, a.id, { isActive: false })],
    );
    expect(answers.filter(({ status }) => status === 200)).toHaveLength(1);
    expect(await activeOwners()).toBe(1);
  }
  // Both step down at once
  await db.run(sql`delete from users`);
  const [a, b] = [await person("owner"), await person("owner")];
  await Promise.all([patch(a.cookie, a.id, { role: "viewer" }), patch(b.cookie, b.id, { role: "viewer" })]);
  expect(await activeOwners()).toBe(1);
});

test("an owner helps somebody who lost the phone, but not themselves", async () => {
  const owner = await person("owner");
  const other = await person("owner");
  expect((await call(removeMfa, { method: "DELETE", cookie: owner.cookie, params: { id: owner.id } })).error.code).toBe("own_account");
  expect((await call(removeMfa, { method: "DELETE", cookie: owner.cookie, params: { id: other.id } })).data.hasMfa).toBe(false);
  expect((await call(me, { cookie: other.cookie })).status).toBe(401);
});

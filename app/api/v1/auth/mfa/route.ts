import { z } from "zod";
import { confirmCode } from "@/lib/server/auth/confirm";
import { logIn } from "@/lib/server/auth/login";
import { typedCode } from "@/lib/server/auth/second-step";
import { sql } from "@/lib/server/db";
import { afterwards, reply, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";

export const GET = route(
  { name: "auth.mfa.state", about: "Whether the own second step is on, and how many recovery codes are left", access: "session" },
  async ({ user, db }) => {
    const row = await db.first<{ left: number }>(sql`select count(*) as left from recovery_codes where user_id = ${user.id} and used_at is null`);
    return { isOn: user.hasMfa, codesLeft: row!.left };
  },
);

export const POST = route(
  {
    name: "auth.mfa",
    about: "The second step of the login: a code from the app, or a recovery code",
    access: "pending",
    body: z.strictObject({ code: typedCode }),
  },
  async ({ body, user, db, request, ip, requestId }) => {
    if (user.state === "active") return { state: "active" };
    await confirmCode(db, user, body.code, requestId);
    const headers = await logIn(db, { request, ip, requestId }, user);
    afterwards(runJobs);
    return reply({ state: "active" }, { headers });
  },
);

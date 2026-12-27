import { z } from "zod";
import { audit } from "@/lib/server/audit";
import { askForCode, logIn } from "@/lib/server/auth/login";
import { isKnownDevice } from "@/lib/server/auth/devices";
import { isPassword, typedPassword } from "@/lib/server/auth/passwords";
import { sql } from "@/lib/server/db";
import { ApiError } from "@/lib/server/errors";
import { afterwards, reply, route } from "@/lib/server/http";
import { runJobs } from "@/lib/server/jobs";
import { forget, limit, networkOf } from "@/lib/server/limits";

const TOO_MANY = "Too many tries. Please wait 15 minutes, or ask for a new password.";
const TOO_MANY_HERE = "Too many people tried to log in to this account. Please wait up to an hour, or use a browser in which you were logged in before.";
type Found = { id: string; name: string; email: string; password_hash: string | null; is_active: boolean; hasMfa: boolean };

export const POST = route(
  {
    name: "auth.login",
    about: "Checks email and password. The answer says whether a code is needed as well (pending) or not (active)",
    access: "public",
    limits: [{ by: "ip", max: 30, per: 900 }],
    body: z.strictObject({
      email: z.string().trim().toLowerCase().min(1, "Please type your email address.").max(254, "This is too long."),
      password: typedPassword,
    }),
  },
  async ({ body: { email, password }, db, request, ip, requestId }) => {
    const here = `${email} ${networkOf(ip)}`;
    await limit(db, "auth.login.here", here, { max: 6, per: 900 }, TOO_MANY);
    const user = await db.first<Found>(sql`
      select id, name, email, password_hash, is_active, mfa_enabled_at is not null as "hasMfa" from users where email = ${email} and deleted_at is null`);
    // Somebody may try from many addresses, so the account is counted as well. A browser that was logged in before has a counter of its
    // own: strangers who know the address cannot lock its owner out.
    const isKnown = !!user && isKnownDevice(request, user.id);
    const [counter, who] = isKnown ? ["auth.login.known", user.id] : ["auth.login.account", email];
    await limit(db, counter, who, isKnown ? { max: 20, per: 900 } : { max: 60, per: 3600 }, isKnown ? TOO_MANY : TOO_MANY_HERE);
    const isRight = await isPassword(password, user?.password_hash);
    if (!user?.is_active || !isRight) {
      // What was typed stays out of it: people sometimes type their password into the wrong field
      const text = !user ? "Somebody tried to log in with an unknown email address" : `A login of ${user.name} failed`;
      const why = !user ? "unknown" : !isRight ? "password" : "inactive";
      await audit(db, { area: "system", event: "auth.login_failed", text, requestId, details: { why, ...(user && { account: user.id }) } });
      throw new ApiError(401, "wrong_login", "The email address or the password is wrong.");
    }
    await forget(db, "auth.login.here", here);
    await forget(db, counter, who);

    const from = { request, ip, requestId };
    if (user.hasMfa) return reply({ state: "pending" }, { headers: await askForCode(db, from, user) });
    const headers = await logIn(db, from, user);
    afterwards(runJobs);
    return reply({ state: "active" }, { headers });
  },
);

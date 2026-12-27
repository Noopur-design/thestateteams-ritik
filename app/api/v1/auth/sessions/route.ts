import { audit } from "@/lib/server/audit";
import { deviceName } from "@/lib/server/auth/devices";
import { sql } from "@/lib/server/db";
import { route } from "@/lib/server/http";
import { endSessionsOf } from "@/lib/server/sessions";

type Device = { id: string; user_agent: string | null; createdAt: string; lastSeenAt: string };

export const GET = route({ name: "auth.sessions", about: "Where the own account is logged in", access: "session" }, async ({ user, db }) => {
  const rows = await db.rows<Device>(sql`
    select id, user_agent, created_at as "createdAt", last_seen_at as "lastSeenAt" from sessions
    where user_id = ${user.id} and state = 'active' and expires_at > now() order by last_seen_at desc limit 100`);
  return rows.map(({ user_agent, ...row }) => ({ ...row, device: deviceName(user_agent), isCurrent: row.id === user.sessionId }));
});

export const DELETE = route(
  { name: "auth.sessions.endOthers", about: "Logs out all other devices of the own account", access: "session" },
  async ({ user, db, requestId }) => {
    const ended = await endSessionsOf(db, user.id, user.sessionId);
    if (ended) await audit(db, { area: "system", event: "auth.sessions_ended", text: "Logged out all other devices", user, requestId });
    return { ended };
  },
);

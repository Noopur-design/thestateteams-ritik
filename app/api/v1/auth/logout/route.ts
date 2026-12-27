import { audit } from "@/lib/server/audit";
import { reply, route } from "@/lib/server/http";
import { endSession, noCookie } from "@/lib/server/sessions";

export const POST = route({ name: "auth.logout", about: "Ends the own session", access: "pending" }, async ({ user, db, requestId }) => {
  await endSession(db, user.sessionId);
  await audit(db, { area: "system", event: "auth.logout", text: "Logged out", user, requestId });
  return reply(null, { headers: { "Set-Cookie": noCookie } });
});

import "server-only";
import { audit } from "../audit";
import type { Db } from "../db";
import { queue } from "../jobs";
import { readCookie, startSession } from "../sessions";
import { deviceName, isKnownDevice, knownCookie } from "./devices";
import { deviceEmail } from "./emails";

type From = { request: Request; ip: string; requestId: string };
type Person = { id: string; name: string; email: string };
type Headers = [string, string][];

const agentOf = (request: Request) => request.headers.get("user-agent") ?? undefined;

/** Everything was right: starts the session and remembers the browser. Returns the headers with the cookies. */
export async function logIn(db: Db, { request, ip, requestId }: From, person: Person, { isFirst = false } = {}): Promise<Headers> {
  const userAgent = agentOf(request);
  const device = deviceName(userAgent);
  const { cookie } = await startSession(db, person.id, "active", { ip, userAgent }, readCookie(request));
  await audit(db, { area: "system", event: "auth.login", text: `Logged in with ${device}`, user: person, requestId });
  // Whoever has just chosen a password knows that this is a new device
  if (!isFirst && !isKnownDevice(request, person.id)) await queue(db, "email", deviceEmail(person, device));
  return [
    ["Set-Cookie", cookie],
    ["Set-Cookie", knownCookie(request, person.id)],
  ];
}

/** The password was right, and the code is still missing */
export async function askForCode(db: Db, { request, ip }: From, person: Person): Promise<Headers> {
  const { cookie } = await startSession(db, person.id, "pending", { ip, userAgent: agentOf(request) }, readCookie(request));
  return [["Set-Cookie", cookie]];
}

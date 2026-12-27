import "server-only";
import { pseudonym } from "../crypto";

const COOKIE = "__Host-clipbomber-known";
const YEAR = 365 * 86_400;
/** People who share one browser */
const MOST_PEOPLE = 5;

const browsers: [RegExp, string][] = [
  [/Edg/, "Edge"],
  [/OPR|Opera/, "Opera"],
  [/SamsungBrowser/, "Samsung Internet"],
  [/Firefox|FxiOS/, "Firefox"],
  [/Chrome|CriOS/, "Chrome"],
  [/Safari/, "Safari"],
];
const systems: [RegExp, string][] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  // An iPad says that it is a Mac
  [/Mac OS X/, "Mac or iPad"],
  [/Windows/, "Windows"],
  [/Linux|CrOS/, "Linux"],
];
const nameIn = (list: [RegExp, string][], text: string) => list.find(([pattern]) => pattern.test(text))?.[1];
/** "Safari on iPhone" */
export const deviceName = (userAgent: string | null | undefined) =>
  [nameIn(browsers, userAgent ?? "") ?? "A browser", nameIn(systems, userAgent ?? "")].filter(Boolean).join(" on ");

/** A sign that only we can make: this person has logged in with this browser before */
const signOf = (userId: string) => pseudonym(`known:${userId}`);
const knownIn = (request: Request) => {
  const cookie = (request.headers.get("cookie") ?? "").split(";").find((part) => part.trim().startsWith(`${COOKIE}=`));
  return cookie?.split("=")[1].split(".").filter(Boolean) ?? [];
};
export const isKnownDevice = (request: Request, userId: string) => knownIn(request).includes(signOf(userId));
/** The cookie that remembers this browser for this person as well */
export function knownCookie(request: Request, userId: string) {
  const sign = signOf(userId);
  const known = [sign, ...knownIn(request).filter((other) => other !== sign)].slice(0, MOST_PEOPLE);
  return `${COOKIE}=${known.join(".")}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${YEAR}`;
}

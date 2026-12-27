import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "./env";

/** A key for one purpose. Knowing one of them does not give the others. */
const keyFor = (purpose: string, secret = env.secret) => {
  if (!secret || secret.length < 32) throw new Error("APP_SECRET is missing or shorter than 32 characters");
  return Buffer.from(hkdfSync("sha256", secret, "clipbomber", purpose, 32));
};

/** For links and cookies: 256 random bits */
export const newToken = () => randomBytes(32).toString("base64url");
/** What the database keeps of a token */
export const hashToken = (token: string) => createHash("sha256").update(token).digest();
export const isSame = (a: string, b: string) => {
  const [first, second] = [hashToken(a), hashToken(b)];
  return timingSafeEqual(first, second);
};
/** A name for something that must not be readable, such as an IP address in a counter */
export const pseudonym = (value: string) => createHmac("sha256", keyFor("pseudonym")).update(value).digest("base64url").slice(0, 24);

const PREFIX = "enc:1:";
/** AES-256-GCM. `context` is part of the check, so that a value cannot be moved to another place. */
export function encrypt(text: string, context: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFor("fields"), iv).setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}
export function decrypt(text: string, context: string) {
  if (!text.startsWith(PREFIX)) throw new Error("This value is not encrypted");
  const bytes = Buffer.from(text.slice(PREFIX.length), "base64url");
  const open = (secret?: string) => {
    const decipher = createDecipheriv("aes-256-gcm", keyFor("fields", secret), bytes.subarray(0, 12)).setAAD(Buffer.from(context));
    decipher.setAuthTag(bytes.subarray(12, 28));
    return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
  };
  try {
    return open();
  } catch (error) {
    if (!env.previousSecret) throw error;
    return open(env.previousSecret);
  }
}

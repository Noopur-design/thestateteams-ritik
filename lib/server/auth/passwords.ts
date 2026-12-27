import "server-only";
import { createHash } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";
import { z } from "zod";
import { invalid } from "../errors";
import { log } from "../log";
import { common } from "./common-passwords";

/** Argon2id with the smallest cost that OWASP recommends: 19 MB of memory and two passes */
const COST = { memoryCost: 19_456, timeCost: 2, parallelism: 1 };
/** The same letter can be typed in more than one way, depending on the keyboard */
const same = (password: string) => password.normalize("NFKC");

export const hashPassword = (password: string) => hash(same(password), COST);

/** The hash of something nobody knows. Without an account the check takes as long as with one, so the time gives nothing away. */
let nobody: Promise<string> | undefined;
export async function isPassword(password: string, stored: string | null | undefined) {
  nobody ??= hashPassword(crypto.randomUUID());
  const isRight = await verify(stored ?? (await nobody), same(password));
  return isRight && !!stored;
}

/** A password that is typed to get in. It may be older than our rules, so only its length is limited. */
export const typedPassword = z.string().min(1, "Please type your password.").max(200, "This is too long.");
/** A password that is chosen */
export const newPassword = z.string().min(12, "Please use at least 12 characters.").max(200, "Please use at most 200 characters.");

/**
 * Whether a password is in a list of stolen ones. Only the first five characters of its SHA-1 leave our server, and with the
 * padding nobody can tell from the size of the answer which of the many passwords behind them was meant.
 */
async function isStolen(password: string) {
  const sum = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${sum.slice(0, 5)}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`The list of stolen passwords answered with ${response.status}`);
    // One line for each: the rest of the sum, a colon, and how often it was seen. 0 is padding.
    return (await response.text()).split("\n").some((line) => {
      const [rest, times] = line.trim().split(":");
      return rest === sum.slice(5) && Number(times) > 0;
    });
  } catch (error) {
    log.warn("The list of stolen passwords cannot be reached, so only the short one is used", { error });
    return false;
  }
}

const isSimple = (password: string) => {
  const text = password.toLowerCase();
  // "aaaaaaaaaaaa", "abcabcabcabc"
  return common.has(text) || /^(.{1,4})\1+$/.test(text);
};

/** Refuses what others would try first. `field` is the one in the form that the message belongs to. */
export async function checkNewPassword(password: string, { name, email }: { name: string; email: string }, field = "password") {
  const refuse = (message: string) => invalid(message, { [field]: message });
  const text = same(password).toLowerCase();
  // Short names are left out, because "ana" is in many good passwords
  const own = [...name.toLowerCase().split(/[^\p{L}\p{N}]+/u), email.toLowerCase().split("@")[0], "clipbomber"].filter((word) => word.length >= 4);
  if (own.some((word) => text.includes(word))) throw refuse("Please leave your name, your email address and ClipBomber out of the password.");
  if (isSimple(password) || (await isStolen(password)))
    throw refuse("This password is on a list of stolen passwords, so others would try it. Please choose another one.");
}

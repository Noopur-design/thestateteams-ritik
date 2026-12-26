import { isGstin, stateOf } from "@/lib/admin/money";
import type { Business } from "@/lib/admin/types";

/** Each check returns what is wrong in plain words, or nothing. An empty field is never wrong. */
export type Check = (value: string) => string | undefined;

const digits = (value: string) => value.replace(/\D/g, "");
/** Capital letters without spaces, for codes such as a GSTIN */
export const asCode = (value: string) => value.replace(/\s/g, "").toUpperCase();

const matches =
  (pattern: RegExp, problem: string): Check =>
  (value) =>
    value && !pattern.test(value) ? problem : undefined;

export const checkEmail = matches(/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/, "This does not look like an email address, for example name@company.com.");
export const checkPincode = matches(/^[1-9]\d{5}$/, "A pincode has 6 digits.");
export const checkPan = matches(/^[A-Z]{5}\d{4}[A-Z]$/, "A PAN has 5 letters, 4 digits and 1 letter.");
export const checkSac = matches(/^99\d{2,4}$/, "A SAC starts with 99 and has 4 to 6 digits.");
export const checkIfsc = matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, "An IFSC has 4 letters, a zero and 6 more letters or digits.");
export const checkUpi = matches(/^[\w.-]{2,}@[a-z][a-z0-9]+$/i, "A UPI ID has a name, an @ and the name of the bank or app.");
export const checkAccount = matches(/^\d{9,18}$/, "An account number has 9 to 18 digits.");

export const checkPhone: Check = (value) => {
  if (!value) return;
  const number = digits(value);
  if (/[^\d\s()+-]/.test(value) || number.length < 8 || number.length > 15) return "This does not look like a phone number.";
  if (value.trim().startsWith("+91") && number.length !== 12) return "After +91 there have to be 10 digits.";
};
/** WhatsApp only finds a number with its country code */
export const checkWhatsApp: Check = (value) => (value && !value.trim().startsWith("+") ? "Start with the country code, for example +91." : checkPhone(value));

export const checkGstin =
  ({ state, pan }: Pick<Business, "state" | "pan">): Check =>
  (value) => {
    if (!value) return;
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value)) return "A GSTIN has 15 characters, for example 22AAAAA0000A1Z5.";
    if (!isGstin(value)) return "One character is wrong. Please compare it with your GST certificate.";
    const own = stateOf({ state: "", gstin: value });
    if (state && own && own !== state) return `This GSTIN belongs to ${own}, but the state above is ${state}.`;
    if (pan && value.slice(2, 12) !== pan) return "The PAN inside this GSTIN is not the PAN next to it.";
  };

export type Profile = "instagram" | "youtube" | "linkedin";
const hosts: Record<Profile, string> = { instagram: "instagram.com", youtube: "youtube.com", linkedin: "linkedin.com" };

/** Turns "@name" or "instagram.com/name" into a full address */
export function tidyProfile(profile: Profile, value: string) {
  const text = value.trim();
  if (!text) return "";
  if (/^@[\w.-]+$/.test(text) && profile !== "linkedin") return `https://www.${hosts[profile]}/${profile === "youtube" ? text : text.slice(1)}`;
  return /^https?:\/\//i.test(text) ? text.replace(/^http:/i, "https:") : `https://${text}`;
}
export const checkProfile =
  (profile: Profile): Check =>
  (value) => {
    if (!value) return;
    const url = URL.canParse(value) ? new URL(value) : undefined;
    if (!url || url.protocol !== "https:") return "Please paste the full address of the profile, starting with https://.";
    if (url.hostname !== hosts[profile] && !url.hostname.endsWith(`.${hosts[profile]}`)) return `This address does not lead to ${hosts[profile]}.`;
    if (url.pathname.length < 2) return "The name of the profile is missing at the end.";
  };

/** A page of this site or another website */
export const checkLink: Check = (value) =>
  value && !/^\/(?!\/)/.test(value) && !(URL.canParse(value) && value.startsWith("https://"))
    ? "Start with / for a page of this website, or with https:// for another one."
    : undefined;

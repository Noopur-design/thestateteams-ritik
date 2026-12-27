import "server-only";
import type { Email } from "../email";

type To = { name: string; email: string };

const now = () => new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
/** Plain text, so nothing that somebody typed can become a part of the layout */
const email = ({ name, email }: To, subject: string, ...lines: string[]): Email => ({
  to: email,
  subject,
  text: [`Hello ${name},`, ...lines, "ClipBomber panel"].join("\n\n"),
});
const NOT_YOU = "If this was not you, ask the owner of the panel for a new password at once.";

export const inviteEmail = (to: To, link: string, from = "The owner") =>
  email(
    to,
    "Your account for the ClipBomber panel",
    `${from} has made an account for you. Open this link to choose your password. It works once, for 7 days:`,
    link,
  );
export const resetEmail = (to: To, link: string) =>
  email(
    to,
    "A new password for the ClipBomber panel",
    "Open this link to choose a new password. It works once, for 60 minutes:",
    link,
    "If you did not ask for this, you can ignore this email. Your password stays as it is.",
  );
export const passwordEmail = (to: To) =>
  email(to, "Your password was changed", `The password of your account was changed on ${now()} (India). All other devices were logged out.`, NOT_YOU);
export const deviceEmail = (to: To, device: string) =>
  email(to, "Login from a new device", `Somebody logged in to your account with ${device} on ${now()} (India). If this was you, everything is fine.`, NOT_YOU);
export const secondStepEmail = (to: To, isOn: boolean) =>
  email(
    to,
    isOn ? "The second step of your login was set up" : "The second step of your login was switched off",
    isOn
      ? `Since ${now()} (India), your login asks for a code from the authenticator app that was set up just now.`
      : `Since ${now()} (India), your login does not ask for a code any more.`,
    NOT_YOU,
  );

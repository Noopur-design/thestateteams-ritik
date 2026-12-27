import "server-only";
import { env } from "./env";

export type Email = { to: string; subject: string; text: string };

/** Without an email service, the panel shows links to copy instead of sending them */
export const canSendEmail = () => !!(env.resendKey && env.emailFrom);

/** Sends through Resend. Throws when it does not work, so that the job is tried again. */
export async function sendEmail({ to, subject, text }: Email, id: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json", "Idempotency-Key": id },
    body: JSON.stringify({ from: env.emailFrom, to: [to], subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`The email service answered with ${response.status}`);
}

import { site } from "@/content/site";

/**
 * TODO: the address that should receive the contact form, for example from a form service or an automation tool.
 * Set it as FORM_ENDPOINT in .env.local, and in the settings of your hosting. See README.md.
 */
const ENDPOINT = process.env.FORM_ENDPOINT;

const MAX_LENGTH = 20_000;
const TIMEOUT = 10_000;

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });

/** Passes the contact form on to FORM_ENDPOINT as JSON. Nothing is stored here. */
export async function POST(request: Request) {
  const { email, whatsapp } = site.contact;
  const instead = whatsapp ? `Please message us on WhatsApp instead: ${whatsapp}.` : email ? `Please write to ${email} instead.` : "Please try again later.";
  if (!ENDPOINT) return fail(503, `Sorry, this form cannot receive messages yet. ${instead}`);

  const text = await request.text();
  if (text.length > MAX_LENGTH) return fail(413, "This message is too long. Please shorten it.");

  try {
    const { form, submissionId, pagePath, fields } = JSON.parse(text);
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...fields, form, submissionId, pagePath }),
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!response.ok) throw new Error(`The form service answered with ${response.status}`);
  } catch (error) {
    console.error("The contact form could not be passed on.", error);
    return fail(502, "Your message could not be sent. Please try again.");
  }
  return Response.json({ ok: true });
}

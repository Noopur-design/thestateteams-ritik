import "server-only";
import { z } from "zod";
import { linksOf } from "@/lib/cms/links";
import { FASTEST } from "@/lib/contact";
import { audit } from "@/lib/server/audit";
import { sql, type Db } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { invalid, unavailable } from "@/lib/server/errors";
import { forward, queue } from "@/lib/server/jobs";
import { log } from "@/lib/server/log";
import { getSite } from "./published";

/** Without characters that nobody sees and the panel refuses. A soft line break, as Word makes it, becomes a normal one. */
const clean = (value: string) => value.replace(/[\u000B\u000C]/g, "\n").replace(/[\u0000-\u0008\u000E-\u001F\u007F]/g, "");
const typed = () => z.string().overwrite(clean).trim();
const answer = (max: number) => typed().max(max, `Please use at most ${max} characters.`).default("");

/** What the contact form sends to POST /api/v1/contact. Its fields have the names of the answers, so that each error finds its field. */
export const contactForm = z.strictObject({
  /** Stays the same when somebody sends the form again */
  submissionId: z.uuid(),
  /** Milliseconds since the form was shown */
  elapsed: z.number().min(0),
  /** The page with the form */
  page: z.string().max(200),
  /** A field that people do not see. Programs that fill in everything give themselves away. */
  website: z.string().max(500).default(""),
  name: typed().min(1, "Please enter your name.").max(120, "Please use at most 120 characters."),
  phone: answer(40),
  email: z.union([z.literal(""), z.email("Enter a valid email address.").max(254)]).default(""),
  contentType: answer(200),
  clipsPerMonth: answer(200),
  delivery: answer(200),
  message: answer(5_000),
});
export type ContactForm = z.infer<typeof contactForm>;

/** Programs that send forms are fast, and fill in every field. They get an honest answer, in case it was a person after all. */
export async function refuseSpam({ website, elapsed }: ContactForm) {
  if (elapsed < FASTEST) throw invalid("That was very fast. Please wait a moment and send it again.");
  if (website) throw invalid(`Your message could not be sent. ${await otherWay()}`);
}

/** "Please message us on WhatsApp instead", with what the site has */
export async function otherWay() {
  const site = await getSite();
  const { email, phone, whatsapp } = site.contact;
  if (linksOf(site).whatsappLink()) return `Please message us on WhatsApp instead: ${whatsapp}.`;
  if (phone) return `Please call us instead: ${phone}.`;
  return email ? `Please write to ${email} instead.` : "Please try again later.";
}

/** The answers for FORM_ENDPOINT, in the form that this service has always got */
export const forwardOf = ({ submissionId, page, website: _website, elapsed: _elapsed, ...answers }: ContactForm) => ({
  ...Object.fromEntries(Object.entries(answers).filter(([, value]) => value)),
  form: "contact",
  submissionId,
  pagePath: page,
});

/** Puts the answers into the enquiries of the panel. Sent again, with or without changes, they are still one enquiry. */
export const storeEnquiry = (pool: Db, form: ContactForm, requestId: string) =>
  pool.transaction(async (db) => {
    const contact = [form.phone, form.email].filter(Boolean).join(", ");
    // Once somebody of us works with an enquiry, or has deleted it, the visitor cannot change it any more. Nor can they do it forever.
    const lead = await db.first<{ id: string; isNew: boolean }>(sql`
      insert into leads as l (id, name, contact, records, clips, delivery, message, source, submission_id)
      values (${crypto.randomUUID()}, ${form.name}, ${contact}, ${form.contentType}, ${form.clipsPerMonth}, ${form.delivery}, ${form.message}, 'Website form', ${form.submissionId})
      on conflict (submission_id) do update set
        name = excluded.name, contact = excluded.contact, records = excluded.records, clips = excluded.clips,
        delivery = excluded.delivery, message = excluded.message, version = l.version + 1
      where l.status = 'new' and l.version < 20 and l.deleted_at is null
        and (l.name, l.contact, l.records, l.clips, l.delivery, l.message)
          is distinct from (excluded.name, excluded.contact, excluded.records, excluded.clips, excluded.delivery, excluded.message)
      returning id, version = 1 as "isNew"`);
    if (!lead) return;
    // Without the name: these lines can never be deleted, and somebody may ask us to delete theirs
    await audit(db, {
      area: "office",
      event: lead.isNew ? "enquiry.received" : "enquiry.changed_by_visitor",
      text: lead.isNew ? "New enquiry through the contact form" : "A visitor sent the contact form again with other answers",
      requestId,
      details: { id: lead.id },
    });
    if (env.formEndpoint) await queue(db, "forward", forwardOf(form));
  });

/** Without a database there is no queue, so the visitor waits for the other service and hears whether it worked */
export async function forwardNow(form: ContactForm) {
  if (!env.formEndpoint) throw unavailable(`Sorry, this form cannot receive messages yet. ${await otherWay()}`, "no_endpoint");
  try {
    await forward(forwardOf(form), form.submissionId);
  } catch (error) {
    log.error("The contact form could not be passed on", { error });
    throw unavailable("Your message could not be sent. Please try again.", "not_forwarded");
  }
}

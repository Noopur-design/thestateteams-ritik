import "server-only";
import { z } from "zod";
import { toPaise } from "@/lib/admin/money";
import type { Operation, SiteKey, Versions } from "@/lib/admin/site-state";
import type { Business, Client, Lead, Paper } from "@/lib/admin/types";
import { postLimits } from "@/lib/cms/posts";
import { sections } from "@/lib/cms/sections";
import type { SiteDoc } from "@/lib/cms/types";
import { icons, type IconName } from "@/lib/icons";

/*
 * What may be written into the database. Fields are saved while somebody types, so an unfinished email address passes here and is marked
 * in the panel. What could harm a visitor, such as a strange link, never passes.
 */

// Only line breaks and tabs. PostgreSQL refuses the character 0 completely.
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const text = (max: number) =>
  z
    .string()
    .max(max, `This is too long. At most ${max} characters fit here.`)
    .refine((value) => !CONTROL.test(value), "This has characters in it that cannot be saved.");
const line = text(300);
const long = text(5000);
const id = z.string().regex(/^[\w.-]{1,64}$/, "This is no valid id.");
const list = <T extends z.ZodType>(entry: T, max: number) => z.array(entry).max(max, `At most ${max} entries fit here.`);
const whole = (max: number) => z.number().int("This has to be a whole number.").min(0).max(max, `This cannot be more than ${max}.`);
const day = z.iso.date("Please choose a date.");

const isUrl = (value: string) => /^https:\/\/[^\s"'<>\\]+$/.test(value) && URL.canParse(value);
/** A page of this site, another website, or a way to reach somebody. Never javascript: or an address without its protocol. */
const link = text(2000).refine(
  (value) => !value || /^\/(?![/\\])[^\s"'<>\\]*$/.test(value) || isUrl(value) || /^(mailto|tel):[^\s"'<>\\]+$/.test(value),
  "A link starts with / for a page of this website, or with https:// for another one.",
);
const profile = text(300).refine((value) => !value || isUrl(value), "Please paste the full address, starting with https://.");
/** A picture or a video. "local:" is the storage of one browser, so nobody else could load it. */
const file = text(2000).refine(
  (value) => (/^\/(assets|files)\/[\w./-]+$/.test(value) && !value.includes("..")) || isUrl(value),
  "This file is not on the server. Please upload it again.",
);
const icon = z.enum(Object.keys(icons) as [IconName, ...IconName[]], "This icon does not exist.");

const mediaBase = {
  id,
  title: line,
  alt: text(1000).optional(),
  poster: file.optional(),
  width: z.number().positive().max(20_000),
  height: z.number().positive().max(20_000),
  duration: z.number().min(0).max(86_400).optional(),
  size: whole(1e11).optional(),
  hasSound: z.boolean().optional(),
  tags: list(text(60), 40),
  addedAt: text(40),
  origin: z.enum(["site", "upload"]),
};
const mediaItem = z.discriminatedUnion("kind", [
  z.strictObject({ ...mediaBase, kind: z.literal(["file", "image"]), src: file }),
  z.strictObject({ ...mediaBase, kind: z.literal("youtube"), src: z.string().regex(/^[\w-]{11}$/, "This is no YouTube video.") }),
]);

const iconText = z.strictObject({ icon, title: line, text: long });
const question = z.strictObject({ question: line, answer: long, auto: z.enum(["speeds", "monthly", "extras", "cost", "trial"]).optional() });
const pair = <T extends z.ZodType>(entry: T) => z.tuple([entry, entry]);
const slug = z.string().regex(/^[a-z0-9-]{1,80}$/, "Only small letters, digits and hyphens.");
const sectionIds = list(z.enum(sections.map((section) => section.id) as [string, ...string[]]), sections.length);

const service = z.strictObject({
  slug,
  title: line,
  name: line,
  recordings: line,
  searchTitle: line,
  text: long,
  icon,
  category: text(80),
  description: long,
  headline: line,
  intro: long,
  points: list(z.tuple([line, long]), 30),
  sources: list(z.tuple([icon, line]), 30),
  questions: list(z.tuple([line, long]), 50),
  isHidden: z.boolean().optional(),
});
const rupees = z.number().min(0).max(1e9);
const plan = z.strictObject({
  clips: whole(100_000),
  days: pair(whole(3650)),
  prices: pair(rupees),
  bestFor: line,
  pace: line,
  isRecommended: z.boolean().optional(),
});
const trial = z.strictObject({
  isOn: z.boolean(),
  clips: whole(100_000),
  price: rupees,
  days: whole(3650),
  note: line,
  bestFor: line,
  pace: line,
  facts: list(line, 20),
});

/** Every part of the site that can be changed */
export const siteSchemas: { [K in SiteKey]: z.ZodType<SiteDoc[K]> } = {
  name: text(40).refine((value) => value.trim(), "The website needs a name."),
  description: text(500),
  media: list(mediaItem, 2000),
  places: z.record(text(120), id.nullable()),
  reel: list(z.strictObject({ id, mediaId: id, href: link, label: line }), 60),
  rows: z.record(text(40), z.strictObject({ title: line, mediaIds: list(id, 100) })),
  portfolio: list(z.strictObject({ id: text(120), mediaId: id, category: text(80), isHidden: z.boolean().optional() }), 1000),
  categories: list(z.strictObject({ id: text(80), name: line, recordings: line }), 60),
  styles: list(z.strictObject({ id, name: line, text: long }), 30),
  services: list(service, 40),
  heroWords: list(text(60), 40),
  steps: list(z.strictObject({ title: line, text: long, full: long }), 20),
  helpful: list(iconText, 40),
  nextSteps: list(z.strictObject({ title: line, text: long }), 20),
  included: list(iconText, 40),
  pricing: z.strictObject({
    trial,
    speeds: pair(text(60)),
    plans: list(plan, 20),
    facts: list(line, 20),
    customTitle: line,
    customText: long,
    extrasNote: long,
  }),
  questions: z.strictObject({ home: list(question, 60), sending: list(question, 60), pricing: list(question, 60) }),
  reviews: list(z.strictObject({ id, quote: long, name: line, role: line, photo: file.optional(), isHidden: z.boolean().optional() }), 200),
  text: z.record(text(80), long),
  hidden: sectionIds,
  homeOrder: sectionIds,
  posts: list(
    z.strictObject({
      id,
      slug,
      title: text(postLimits.title),
      description: text(postLimits.description),
      date: day,
      mediaId: id.nullable(),
      body: text(postLimits.body),
      isHidden: z.boolean().optional(),
      isAddressFixed: z.boolean().optional(),
    }),
    500,
  ).refine((all) => new Set(all.map((post) => post.slug)).size === all.length, "Two articles have the same address."),
  contact: z.strictObject({ phone: text(40), whatsapp: text(40), email: text(254), address: text(500), hours: text(120) }),
  examples: z.strictObject({ email: text(254), address: text(500) }),
  social: z.strictObject({ instagram: profile, youtube: profile, linkedin: profile }),
  seo: z.record(z.string().regex(/^\/[\w/-]{0,200}$/), z.strictObject({ title: line, description: text(1000) })),
  isSearchable: z.boolean(),
  switches: z.strictObject({
    isOffline: z.boolean(),
    offlineTitle: line,
    offlineText: text(2000),
    hasWhatsAppButton: z.boolean(),
    hasContactForm: z.boolean(),
    hasMotion: z.boolean(),
    banner: z.strictObject({ isOn: z.boolean(), text: line, label: text(80), href: link }),
  }),
};
const siteKeys = Object.keys(siteSchemas) as [SiteKey, ...SiteKey[]];

const percent = z.number().min(0).max(100, "This cannot be more than 100.");
/** Rupees with two decimals, rounded like the totals are (lib/admin/money.ts) */
const amount = z
  .number()
  .min(0)
  .max(1e11)
  .transform((value) => toPaise(value) / 100);

const person = {
  name: line,
  company: line,
  email: text(254),
  phone: text(60),
  gstin: text(20),
  address: text(500),
  city: text(120),
  state: text(120),
  pincode: text(12),
};
export const clientSchema: z.ZodType<Omit<Client, "createdAt">> = z.strictObject({ id, ...person, notes: long });

export const leadSchema: z.ZodType<Omit<Lead, "createdAt">> = z.strictObject({
  id,
  name: line,
  contact: line,
  records: line,
  clips: line,
  delivery: line,
  message: long,
  status: z.enum(["new", "talking", "quoted", "won", "lost"]),
  source: text(80),
  notes: long,
  clientId: id.optional(),
  followUp: day.optional(),
});

const uniqueIds = (entries: { id: string }[]) => new Set(entries.map((entry) => entry.id)).size === entries.length;
/** Without totals, which are worked out, and without our own details, which the server adds when the paper is sent */
export const paperSchema: z.ZodType<Omit<Paper, "createdAt" | "business">> = z
  .strictObject({
    id,
    kind: z.enum(["quote", "invoice"]),
    number: text(40).refine((value) => value && value === value.trim(), "Every paper needs a number."),
    client: z.strictObject({ id, ...person, notes: long, createdAt: text(40) }),
    date: day,
    until: day,
    items: list(
      z.strictObject({
        id,
        description: text(500),
        detail: text(2000),
        // Three decimals, like in the totals
        quantity: z
          .number()
          .min(0)
          .max(1e8)
          .transform((value) => Math.round(value * 1000) / 1000),
        rate: amount,
      }),
      200,
    )
      .min(1, "Add at least one item.")
      .refine(uniqueIds, "Two items have the same id."),
    discount: z.strictObject({ type: z.enum(["percent", "amount"]), value: amount }),
    taxRate: percent,
    status: z.enum(["draft", "sent", "accepted", "declined", "cancelled"]),
    payments: list(
      z.strictObject({ id, date: day, amount: amount.refine((value) => value > 0, "Fill in the amount."), method: text(60), reference: text(200) }),
      200,
    ).refine(uniqueIds, "Two payments have the same id."),
    notes: long,
    terms: long,
    quoteId: id.optional(),
  })
  .refine(({ date, until }) => until >= date, { path: ["until"], message: "This is before the date of the paper." })
  .refine(({ discount: { type, value } }) => type === "amount" || value <= 100, { path: ["discount"], message: "A discount cannot be more than 100 percent." })
  .refine(({ kind, status }) => (kind === "invoice" ? !["accepted", "declined"].includes(status) : status !== "cancelled"), {
    path: ["status"],
    message: "This paper cannot have this state.",
  })
  .refine(({ kind, payments }) => kind === "invoice" || !payments.length, { path: ["payments"], message: "Only invoices have payments." });

const businessFields = z.strictObject({
  legalName: line,
  address: text(500),
  city: text(120),
  state: text(120),
  pincode: text(12),
  email: text(254),
  phone: text(60),
  gstin: text(20),
  pan: text(20),
  sac: text(12),
  bankName: line,
  accountName: line,
  accountNumber: text(40),
  ifsc: text(20),
  upiId: text(120),
  signatory: line,
  invoicePrefix: text(12),
  quotePrefix: text(12),
  countersOf: z.string().regex(/^\d{4}-\d{2}$/),
  nextInvoice: whole(99_999),
  nextQuote: whole(99_999),
  taxRate: percent,
  dueDays: whole(3650),
  quoteDays: whole(3650),
  invoiceNotes: long,
  quoteNotes: long,
  terms: long,
});
export const businessSchema: z.ZodType<Partial<Business>> = businessFields.partial().refine((fields) => Object.keys(fields).length, "Nothing was changed.");

const note = text(300);
const action = <T extends string>(type: T) => ({ type: z.literal(type), note });
const setPart = z.discriminatedUnion(
  "key",
  siteKeys.map((key) => z.strictObject({ ...action("site.set"), key: z.literal(key), value: siteSchemas[key] })) as unknown as [
    z.ZodObject<{ key: z.ZodLiteral }>,
  ],
);
/** One change. The type is the same as in the panel, only without what the server decides by itself. */
const operation = z.discriminatedUnion("type", [
  setPart as unknown as z.ZodObject<{ type: z.ZodLiteral<"site.set"> }>,
  z.strictObject({ ...action("site.unset"), key: z.enum(siteKeys) }),
  z.strictObject({ ...action("site.publish"), parts: z.array(z.enum(siteKeys)).min(1).max(siteKeys.length).optional() }),
  z.strictObject(action("site.discard")),
  z.strictObject({ ...action("client.save"), entry: clientSchema }),
  z.strictObject({ ...action("enquiry.save"), entry: leadSchema }),
  z.strictObject({ ...action("paper.save"), entry: paperSchema }),
  z.strictObject({ ...action("client.delete"), id }),
  z.strictObject({ ...action("enquiry.delete"), id }),
  z.strictObject({ ...action("paper.delete"), id }),
  z.strictObject({ ...action("business.save"), fields: businessSchema }),
]) as unknown as z.ZodType<Operation>;

export type Changes = { operations: Operation[]; versions: Versions };
export const changesSchema: z.ZodType<Changes> = z.strictObject({
  operations: z.array(operation).min(1).max(100),
  /** The version of every row that is changed, as the sender knows it: { "draft/pricing": 3, "client/<id>": 1 }. A new row has none. */
  versions: z.record(text(120), whole(Number.MAX_SAFE_INTEGER)),
});

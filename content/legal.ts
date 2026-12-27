import type { SiteDoc } from "@/lib/cms/types";
import type { Block, Inline } from "@/lib/rich-text";

/** What the texts depend on, so that they always say what the site does */
export type LegalFacts = {
  site: SiteDoc;
  /** With a database, enquiries are stored */
  isStored: boolean;
  /** Another service gets a copy of every enquiry, see FORM_ENDPOINT */
  isForwarded: boolean;
  /** On a server of our own, which notes every visit, see deploy/ */
  hasLogs: boolean;
};

export type LegalText = {
  title: string;
  /** For search results and link previews */
  description: (name: string) => string;
  /** Day of the last change, e.g. "2026-12-25" */
  updated: string;
  /** Shows a note at the top, and keeps the page out of search results */
  isDraft: boolean;
  body: (facts: LegalFacts) => Block[];
};

const h2 = (text: string): Block => ({ type: "h2", children: [text] });
const p = (...children: Inline[]): Block => ({ type: "p", children });
const ul = (...items: string[]): Block => ({ type: "ul", items: items.map((item) => [{ type: "text", children: [item] }]) });

/** "Message us on WhatsApp or call +91 …", with only what there is */
function contactLine({ contact }: SiteDoc) {
  const ways = [contact.email && `write to ${contact.email}`, contact.whatsapp && "message us on WhatsApp", contact.phone && `call ${contact.phone}`];
  const line = ways.filter(Boolean).join(" or ");
  return line ? `${line[0].toUpperCase()}${line.slice(1)}.` : "Use the form on our contact page.";
}

/** Where the answers of the contact form go */
function formLine({ site, isStored, isForwarded }: LegalFacts) {
  const { whatsapp } = site.contact;
  const answers = `What you type into our contact form: your name, ${whatsapp ? "" : "your email address and phone number, "}what you record, the number of clips, the delivery time and your message.`;
  const ways = [
    whatsapp && "The form opens WhatsApp with this text. WhatsApp handles the message under its own terms.",
    isStored && `We ${whatsapp ? "also " : ""}store your answers in our own database, so that we can reply and keep track of your request.`,
    !isStored && whatsapp && "Nothing is stored on this site.",
    isForwarded && (isStored || !whatsapp) && "A service that receives messages for us gets a copy.",
  ];
  return [answers, ...ways.filter(Boolean)].join(" ");
}

/**
 * TODO: both texts below are outlines. They say only what is already certain. Add the points listed above each of them,
 * let a lawyer check the result, and then set `isDraft` to false.
 */

/**
 * TODO, still missing in the privacy policy:
 * - the legal name and the registered address of the company
 * - billing details and the payment provider
 * - whether client clips may be shown in the portfolio, and how permission is asked
 * - the tools and companies that process client files, and the countries they do this in
 * - analytics and advertising tools, once they are in use
 * - how long recordings, finished clips and invoices are kept
 * - a check against the laws that apply, such as India's Digital Personal Data Protection Act and the GDPR
 * - the name of a contact person or grievance officer, if one is required
 */
export const privacy: LegalText = {
  title: "Privacy Policy",
  description: (name) => `How ${name} handles the personal data of visitors and clients.`,
  updated: "2026-12-27",
  isDraft: true,
  body: (facts) => [
    h2("Who we are"),
    p(`${facts.site.name} is a video clipping service in India. In this policy, “we” means ${facts.site.name}.`),
    h2("What we collect"),
    ul(
      formLine(facts),
      "The recordings and notes you send us, including the people who appear in them.",
      "What we need to work with you, such as orders, invoices and our messages.",
      ...(facts.isStored
        ? ["Your IP address, for about a day and only as a code that nobody can read, to count how often the form is sent. This keeps out spam."]
        : []),
      ...(facts.hasLogs
        ? [
            "For each page you open: the time, the page, the browser and your IP address. Our server keeps this for 180 days, so that we can find errors and attacks.",
          ]
        : []),
      "Cookies, as described below.",
    ),
    h2("What we use it for"),
    p("We use this information to answer your request, to make and deliver your clips, to send invoices and keep our records, and to keep this site working."),
    h2("AI and other tools"),
    p("Our workflow uses software, including AI tools, to transcribe recordings and to find possible moments for clips."),
    h2("Cookies"),
    p(
      "Some cookies are needed to make this site work. For others, you decide. You can change your choice at any time under “Cookies”, at the bottom of every page.",
    ),
    ...(facts.isStored
      ? [
          h2("How long we keep enquiries"),
          p(
            "We keep the answers from the contact form for as long as we need them to answer you and to work with you, or until you ask us to delete them. What we delete is erased from our database after 90 days. Backups can hold a copy for a while longer.",
          ),
        ]
      : []),
    h2("Your rights"),
    p("You can ask us which personal data we hold about you, and ask us to correct or delete it."),
    ...(facts.isStored
      ? [
          p(
            `To have an enquiry deleted, tell us the name you used in the form and roughly when you sent it. ${contactLine(facts.site)} You can also take back your consent at any time. India's Digital Personal Data Protection Act, 2023 describes these rights.`,
          ),
        ]
      : []),
    h2("Contact"),
    p(`Questions about privacy? ${contactLine(facts.site)}`),
    h2("Changes"),
    p("When this policy changes, we update the date at the top of this page."),
  ],
};

/**
 * TODO, still missing in the terms:
 * - the legal name of the company
 * - how extra work is quoted and approved
 * - whether GST is included, when invoices are sent, how they can be paid and when payment is due
 * - how long a revision round stays open, and what happens to clips that are not used in a month
 * - who owns the finished clips, and from which moment
 * - the minimum term, the notice period and what happens to work in progress when a plan ends
 * - liability, which law applies and which courts decide (to be written by a lawyer)
 */
export const terms: LegalText = {
  title: "Terms & Conditions",
  description: (name) => `The terms for working with ${name}.`,
  updated: "2026-12-26",
  isDraft: true,
  body: ({ site }) => [
    h2("About these terms"),
    p(`These terms apply to the services of ${site.name} (“we”) and to everyone who orders them (“you”).`),
    h2("The service"),
    p(
      "We turn long videos you send us into short vertical clips. Every plan covers the number of finished clips per month shown on the ",
      {
        href: "/pricing",
        children: ["pricing page"],
      },
      ".",
    ),
    h2("What is included"),
    p("Every plan includes:"),
    ul(...site.included.map(({ title }) => title)),
    p(site.pricing.extrasNote),
    h2("Your recordings"),
    p("You confirm that you own the recordings you send us, or have permission to use them. That includes the music, the images and the people in them."),
    h2("Prices"),
    p(
      "The prices of the plans are per month and in Indian rupees, as shown on the pricing page. If we offer a trial, it is for new clients, is paid once and has one delivery time.",
    ),
    h2("Delivery and revisions"),
    p(
      "Clips are delivered in scheduled batches, within the delivery time you choose for your plan. The pricing page shows both times. One revision round is included for each batch.",
    ),
    h2("Results"),
    p("We cannot promise a number of views, followers or sales. How a video performs depends on the platform and its audience."),
    h2("Contact"),
    p(`Questions about these terms? ${contactLine(site)}`),
  ],
};

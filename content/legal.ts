import type { Block, Inline } from "@/lib/rich-text";
import { extrasNote, included } from "./pricing";
import { site } from "./site";

export type LegalText = {
  title: string;
  /** For search results and link previews */
  description: string;
  /** Day of the last change, e.g. "2026-12-25" */
  updated: string;
  /** Shows a note at the top, and keeps the page out of search results */
  isDraft: boolean;
  body: Block[];
};

const h2 = (text: string): Block => ({ type: "h2", children: [text] });
const p = (...children: Inline[]): Block => ({ type: "p", children });
const ul = (...items: string[]): Block => ({ type: "ul", items: items.map((item) => [{ type: "text", children: [item] }]) });

const contact = site.contact.email || "[Email address]";

/**
 * TODO: both texts below are outlines. They say only what is already certain. Replace every part in [square brackets],
 * let a lawyer check the result, and then set `isDraft` to false.
 */
export const privacy: LegalText = {
  title: "Privacy Policy",
  description: `How ${site.name} handles the personal data of visitors and clients.`,
  updated: "2026-12-25",
  isDraft: true,
  body: [
    h2("Who we are"),
    p(`${site.name} is a short-form content production service of [legal name of the company], [registered address]. In this policy, “we” means that company.`),
    h2("What we collect"),
    ul(
      "What you fill in on our contact form: your name, company or channel, email address, phone number and message.",
      "The recordings, brand files and notes you send us for production, including the people who appear in them.",
      "What we need to work with you, such as orders, invoices and our messages. [Add billing details and the payment provider.]",
      "Cookies, as described below.",
    ),
    h2("What we use it for"),
    p(
      "We use this information to answer your request, to produce and deliver your clips, to send invoices and keep our records, and to keep this site working.",
    ),
    p("[State whether client clips may be shown in a portfolio, and how permission is asked.]"),
    h2("AI and other tools"),
    p("Our workflow uses software, including AI tools, to transcribe recordings and to find possible moments for clips."),
    p("[List the tools and companies that process client files, and the countries they do this in.]"),
    h2("Cookies"),
    p(
      "Some cookies are needed to make this site work. For others, you decide. You can change your choice at any time under Cookie Settings, at the bottom of every page.",
    ),
    p("[List the analytics and advertising tools once they are in use.]"),
    h2("How long we keep it"),
    p("[State how long messages, recordings, finished clips and invoices are kept.]"),
    h2("Your rights"),
    p("You can ask us which personal data we hold about you, and ask us to correct or delete it."),
    p("[Check this part against the laws that apply to your clients, such as India’s Digital Personal Data Protection Act and the GDPR.]"),
    h2("Contact"),
    p(`Questions about privacy? Write to ${contact}. [Add the name of the contact person or grievance officer, if one is required.]`),
    h2("Changes"),
    p("When this policy changes, we update the date at the top of this page."),
  ],
};

export const terms: LegalText = {
  title: "Terms & Conditions",
  description: `The terms for working with ${site.name}.`,
  updated: "2026-12-25",
  isDraft: true,
  body: [
    h2("About these terms"),
    p(`These terms apply to the services of [legal name of the company], working as ${site.name} (“we”), and to everyone who orders them (“you”).`),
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
    ul(...included.map(({ title }) => title)),
    p(`${extrasNote} [State how extra work is quoted and approved.]`),
    h2("Your recordings"),
    p("You confirm that you own the recordings you send us, or have permission to use them. That includes the music, the images and the people in them."),
    h2("Prices and payment"),
    p("Prices are per month and in Indian rupees, as shown on the pricing page."),
    p("[State whether GST is included, when invoices are sent, how they can be paid and when payment is due.]"),
    h2("Delivery and revisions"),
    p("Clips are delivered in scheduled batches. One consolidated revision round is included."),
    p("[State the delivery times, how long a revision round stays open, and what happens to clips that are not used in a month.]"),
    h2("Rights to the finished clips"),
    p("[State who owns the finished clips and the project files, and from which moment.]"),
    h2("Results"),
    p("We cannot promise a number of views, followers or sales. How a video performs depends on the platform and its audience."),
    h2("Ending a plan"),
    p("[State the minimum term, the notice period and what happens to work in progress.]"),
    h2("Liability"),
    p("[To be written by a lawyer.]"),
    h2("Governing law"),
    p("[State which law applies and which courts decide.]"),
    h2("Contact"),
    p(`Questions about these terms? Write to ${contact}.`),
  ],
};

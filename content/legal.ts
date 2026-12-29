import { linksOf } from "@/lib/cms/links";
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

/** "Write to …, message us on WhatsApp or call +91 …", with only what there is, and as links */
function contactLine(site: SiteDoc): Inline[] {
  const { email, phone } = site.contact;
  const { whatsappLink, phoneLink } = linksOf(site);
  const ways: [words: string, link: Inline][] = [];
  if (email) ways.push(["write to ", { href: `mailto:${email}`, children: [email] }]);
  if (whatsappLink()) ways.push(["message us on ", { href: whatsappLink(`Hi ${site.name}, I have a question.`), children: ["WhatsApp"] }]);
  // The number stays on one line
  if (phone) ways.push(["call ", { href: phoneLink, children: [phone.replaceAll(" ", "\u00a0")] }]);
  if (!ways.length) return ["Use the form on our ", { href: "/get-in-touch", children: ["contact page"] }, "."];
  const line = ways.flatMap(([words, link], i) => {
    if (!i) return [`${words[0].toUpperCase()}${words.slice(1)}`, link];
    return [`${i === ways.length - 1 ? " or " : ", "}${words}`, link];
  });
  return [...line, "."];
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
 * The three texts below say how we work, in plain words. They are not written by a lawyer. Let one read them, above all:
 * - the legal name of the company, once it is registered under another name than the one on the site
 * - GST, the notice period and the liability
 * - the grievance officer, if India's Digital Personal Data Protection Act asks for one, and the GDPR for clients in Europe
 */
const CHANGED = "2026-12-29";

/**
 * TODO: set this to true once the owner has agreed to the rules in them, above all what happens to the money when a client cancels.
 * Visitors do not see this. Until then the dashboard of the panel reminds the owner to read them.
 */
export const isConfirmed = false;

export const privacy: LegalText = {
  title: "Privacy Policy",
  description: (name) => `Which personal data ${name} collects from visitors and clients, what it is used for, how long it is kept and how to have it deleted.`,
  updated: CHANGED,
  isDraft: false,
  body: (facts) => [
    h2("Who we are"),
    p(
      `${facts.site.name} is a video clipping service in India. In this policy, “we” means ${facts.site.name}.${facts.site.contact.address ? " Our address is at the bottom of every page." : ""}`,
    ),
    h2("What we collect"),
    ul(
      formLine(facts),
      "What you tell us by phone, by email or in a chat.",
      "The recordings and notes you send us, including the people who appear in them.",
      "What we need to work with you, such as orders, invoices and payments.",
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
    h2("Your recordings"),
    p("We use your recordings only to make your clips. We show a finished clip in our portfolio only if you agree to it."),
    h2("AI and other tools"),
    p(
      "Our workflow uses software, including AI tools, to transcribe recordings and to find possible moments for clips. People decide which moments become clips.",
    ),
    h2("Who else receives data"),
    p("We do not sell personal data. Some companies work for us and receive only what they need for it:"),
    ul(
      "the company that hosts this website,",
      ...(facts.site.media.some(({ kind }) => kind === "youtube")
        ? ["YouTube (Google), which sees your IP address when a page shows a video from there,"]
        : []),
      "WhatsApp and our email provider, when you write to us there,",
      "the service that we agree on with you for sending large files,",
      "the providers of the software that we edit and transcribe with,",
      "our bank or a payment service, and our accountant, for invoices and payments.",
    ),
    p("Some of them may process data outside of India. We give data to authorities only when the law requires it."),
    h2("Cookies"),
    p(
      "This site sets one cookie. It remembers your choice about cookies for about six months. We do not use cookies to count visitors or to measure ads at the moment. If that changes, they stay off until you allow them. You can change your choice at any time under “Cookies”, at the bottom of every page.",
    ),
    h2("How long we keep it"),
    p(
      "We keep recordings and finished clips as long as we need them for your order. Ask us, and we delete them earlier. Invoices stay as long as tax law asks for.",
    ),
    ...(facts.isStored
      ? [
          p(
            "We keep the answers from the contact form for as long as we need them to answer you and to work with you, or until you ask us to delete them. What we delete is erased from our database after 90 days. Backups can hold a copy for a while longer.",
          ),
        ]
      : []),
    h2("Children"),
    p("Our service is for adults. If a child appears in your recording, you need the permission of the parents before you send it."),
    h2("Your rights"),
    p(
      `You can ask us which personal data we hold about you, and ask us to correct or delete it. You can also take back your consent at any time. India's Digital Personal Data Protection Act, 2023 describes these rights. `,
      ...contactLine(facts.site),
    ),
    ...(facts.isStored ? [p("To have an enquiry deleted, tell us the name you used in the form and roughly when you sent it.")] : []),
    h2("Questions and complaints"),
    p(`Something about your data is not right? `, ...contactLine(facts.site), ` We look into it and answer you.`),
    h2("Changes"),
    p("When this policy changes, we update the date at the top of this page."),
  ],
};

export const terms: LegalText = {
  title: "Terms & Conditions",
  description: (name) =>
    `The terms for working with ${name}: what a plan includes, delivery, revisions, payment, who owns the clips and what happens when you cancel.`,
  updated: CHANGED,
  isDraft: false,
  body: ({ site }) => [
    h2("About these terms"),
    p(`These terms apply to the services of ${site.name} (“we”) and to everyone who orders them (“you”).`),
    h2("The service"),
    p(
      "We turn long videos you send us into short vertical clips. Every plan covers the number of finished clips per month shown on the ",
      { href: "/pricing", children: ["pricing page"] },
      ". We do not post the clips for you.",
    ),
    h2("What is included"),
    p("Every plan includes:"),
    ul(...site.included.map(({ title }) => title)),
    p(`${site.pricing.extrasNote} We agree on extra work and its price with you before we begin.`),
    h2("Your recordings"),
    p(
      "You confirm that you own the recordings you send us, or have permission to use them. That includes the music, the images and the people in them. Do not send us anything that breaks the law. We may turn down a recording.",
    ),
    p("Keep a copy of every recording. We do not keep an archive and may delete files once an order is finished."),
    h2("Prices and payment"),
    p(
      "The prices of the plans are per month and in Indian rupees, as shown on the pricing page. If we offer a trial, it is for new clients, is paid once and has one delivery time. We confirm the total, including any tax, before you pay. How and when you pay is on your invoice.",
    ),
    h2("Delivery and revisions"),
    p(
      "Clips are delivered as files over the internet, in scheduled batches, within the delivery time you choose for your plan. The pricing page shows both times. The time starts when we have your complete recording and everything we need to begin. One revision round is included for each batch.",
    ),
    h2("Who owns the clips"),
    p(
      "Your recordings stay yours. Once a batch is paid for, its clips are yours as well, and you may post and change them wherever you like. Music, fonts and pictures from others keep their own licenses.",
    ),
    h2("What you post"),
    p("You decide which clips you publish, and you are responsible for them on your channels. Each platform has rules of its own."),
    h2("Results"),
    p("We cannot promise a number of views, followers or sales. How a video performs depends on the platform and its audience."),
    h2("Cancelling"),
    p(
      "You can stop a plan at the end of any month. The ",
      { href: "/refund-policy", children: ["refund and cancellation policy"] },
      " says what happens to money you have already paid.",
    ),
    h2("Our responsibility"),
    p("We do our work with care. As far as the law allows, what we can owe you for an order is limited to what you paid for it."),
    h2("Law"),
    p("The law of India applies to these terms."),
    h2("Changes"),
    p("When these terms change, we update the date at the top of this page. An order that is already running keeps the terms it started with."),
    h2("Contact"),
    p(`Questions about these terms? `, ...contactLine(site)),
  ],
};

export const refunds: LegalText = {
  title: "Refund & Cancellation Policy",
  description: (name) => `When you get your money back from ${name}, what happens if you cancel after we have started, and how to stop a monthly plan.`,
  updated: CHANGED,
  isDraft: false,
  body: ({ site }) => [
    h2("Before we have started"),
    p("If you cancel before we have started with your first recording, you get back everything you paid. This also holds for a trial."),
    h2("Stopping a monthly plan"),
    p(
      "A plan runs until the end of the month you have paid for. To stop it, tell us before the next month begins, and no further month is charged. The clips of the running month are still delivered. Once we have started with it, that month is not refunded.",
    ),
    h2("Trials and extra work"),
    p("Once we have started with a trial or with extra work that you ordered, its price is not refunded."),
    h2("Clips that are left over"),
    p("If you have less footage than your plan needs, tell us before the month ends. We then agree with you on what happens with the clips that are left."),
    h2("If something is wrong with a clip"),
    p(
      "If we have made a mistake, for example a wrong word in the captions, tell us, and we correct it. One revision round for your own wishes is included in every batch.",
    ),
    h2("If we cannot deliver"),
    p("If we cannot deliver clips although you have sent us everything we need, you get back what you paid for them."),
    h2("Views and followers"),
    p("Nobody can promise how a video performs. Clips that got fewer views than you hoped for are not refunded."),
    h2("How to ask for a refund"),
    p(
      ...contactLine(site),
      ` Tell us your name and which order it is about. We send the money back the way you paid it. How long it takes to arrive depends on your bank.`,
    ),
    h2("Delivery"),
    p("We send all clips as files over the internet. Nothing is shipped to you."),
  ],
};

import type { PageId } from "./texts";

export type Section = { id: string; page: PageId; name: string };

/** Sections that can be switched off. Those on the home page can also change places. */
export const sections: Section[] = [
  { id: "home.reel", page: "home", name: "Moving row of clips at the top" },
  { id: "home.why", page: "home", name: "Why clipping matters" },
  { id: "home.services", page: "home", name: "What we clip" },
  { id: "home.process", page: "home", name: "The four steps" },
  { id: "home.styles", page: "home", name: "Editing styles" },
  { id: "home.pricing", page: "home", name: "Prices" },
  { id: "home.included", page: "home", name: "In every plan" },
  { id: "home.reviews", page: "home", name: "Reviews" },
  { id: "home.row", page: "home", name: "Extra row of clips" },
  { id: "home.questions", page: "home", name: "Questions" },
  { id: "services.styles", page: "services", name: "Editing styles" },
  { id: "service.points", page: "service", name: "What we take care of" },
  { id: "service.sources", page: "service", name: "What to send" },
  { id: "service.questions", page: "service", name: "Questions" },
  { id: "service.others", page: "service", name: "Other services" },
  { id: "how.steps", page: "how", name: "The four steps" },
  { id: "how.helpful", page: "how", name: "What to send" },
  { id: "how.questions", page: "how", name: "Questions" },
  { id: "pricing.included", page: "pricing", name: "In every plan" },
  { id: "pricing.table", page: "pricing", name: "Table with both speeds" },
  { id: "pricing.questions", page: "pricing", name: "Questions" },
  { id: "about.why", page: "about", name: "Why we do this" },
  { id: "about.how", page: "about", name: "How we work" },
  { id: "contact.next", page: "contact", name: "What happens next" },
  { id: "all.call", page: "all", name: "Call to action above the footer" },
];

/** The sections of the home page under the top, in their first order */
export const homeOrder = [
  "home.why",
  "home.services",
  "home.process",
  "home.styles",
  "home.pricing",
  "home.included",
  "home.reviews",
  "home.row",
  "home.questions",
];

/** An order that was saved before a section was added to the code. The new one stands before the section that follows it in the first order. */
export const withNewSections = (order: string[]) =>
  homeOrder.reduceRight((all, id, i) => {
    if (all.includes(id)) return all;
    const next = homeOrder[i + 1];
    return next ? all.toSpliced(all.indexOf(next), 0, id) : [...all, id];
  }, order);

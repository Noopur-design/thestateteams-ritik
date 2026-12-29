import { posts } from "@/content/blog";
import { reviews } from "@/content/clients";
import { faq, pricingQuestions, sendingQuestions } from "@/content/faq";
import { media } from "@/content/media";
import { categories, portfolio } from "@/content/portfolio";
import { included, pricing } from "@/content/pricing";
import { helpful, heroWords, nextSteps, steps, styles } from "@/content/process";
import { services } from "@/content/services";
import { seo } from "@/content/seo";
import { site } from "@/content/site";
import { firstPlaces } from "./places";
import { homeOrder, withNewSections } from "./sections";
import { textFields } from "./texts";
import type { SiteDoc } from "./types";

/** Neighbours differ in color, and the podcast is in the middle when the page opens */
const reel = ["gaming", "business", "interview", "podcast", "educational", "talking-head", "livestream"].map((name) => {
  const { slug, title } = services.find((service) => service.slug.startsWith(name))!;
  return { id: `reel-${slug}`, mediaId: firstPlaces[`service.${slug}`]!, href: `/services/${slug}`, label: title };
});

/** The site as it is written in content/ */
export const defaults: SiteDoc = {
  name: site.name,
  description: site.description,
  media,
  places: firstPlaces,
  reel,
  rows: {},
  portfolio,
  categories,
  styles,
  services,
  heroWords,
  steps,
  helpful,
  nextSteps,
  included,
  pricing,
  questions: { home: faq, sending: sendingQuestions, pricing: pricingQuestions },
  reviews,
  posts,
  text: Object.fromEntries(textFields.map(({ key, value }) => [key, value])),
  hidden: [],
  homeOrder,
  contact: site.contact,
  examples: site.examples,
  social: site.social,
  seo,
  isSearchable: site.isSearchable,
  switches: {
    isOffline: false,
    offlineTitle: "We will be back *soon*.",
    offlineText: "We are working on our website. You can still reach us on WhatsApp or by phone.",
    hasWhatsAppButton: true,
    hasContactForm: true,
    hasMotion: true,
    banner: { isOn: false, text: "", label: "", href: "" },
  },
};

/** The first version with everything that was changed since. Changes are kept per top-level key. */
export const withChanges = (...changes: (Partial<SiteDoc> | null | undefined)[]): SiteDoc => {
  const doc = Object.assign({}, defaults, ...changes) as SiteDoc;
  // Without opening hours it is from before the first email address and office. Empty meant then that there was none yet.
  const { email, address, ...ways } = doc.contact;
  const own = "hours" in doc.contact ? { email, address } : { email: email || defaults.contact.email, address: address || defaults.contact.address };
  // The trial, the opening hours, and sections, texts and pages that were added to the code later still need their first version
  return {
    ...doc,
    homeOrder: withNewSections(doc.homeOrder),
    pricing: { ...defaults.pricing, ...doc.pricing },
    contact: { ...defaults.contact, ...ways, ...own },
    // A place without a video is null, so one that is missing is new
    places: { ...defaults.places, ...doc.places },
    text: { ...defaults.text, ...doc.text },
    seo: { ...defaults.seo, ...doc.seo },
    switches: { ...defaults.switches, ...doc.switches },
  };
};

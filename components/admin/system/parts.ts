import { isSame } from "@/lib/admin/site-state";
import { withChanges } from "@/lib/cms/defaults";
import { placesOf } from "@/lib/cms/places";
import { sections } from "@/lib/cms/sections";
import { pages, textFields } from "@/lib/cms/texts";
import type { SiteDoc } from "@/lib/cms/types";

/** Every part of the site in plain words, with the screen where it is changed */
export const parts: Record<keyof SiteDoc, { name: string; href: string }> = {
  name: { name: "Company name", href: "/admin/settings?tab=company" },
  description: { name: "Company description", href: "/admin/settings?tab=company" },
  media: { name: "Uploads", href: "/admin/uploads" },
  places: { name: "Videos on the pages", href: "/admin/videos" },
  reel: { name: "Moving row of clips", href: "/admin/videos" },
  rows: { name: "Extra rows of clips", href: "/admin/videos" },
  portfolio: { name: "Portfolio", href: "/admin/portfolio" },
  categories: { name: "Portfolio categories", href: "/admin/portfolio" },
  styles: { name: "Editing styles", href: "/admin/pages" },
  services: { name: "Services", href: "/admin/services" },
  heroWords: { name: "Changing words at the top", href: "/admin/pages" },
  steps: { name: "The four steps", href: "/admin/pages" },
  helpful: { name: "What to send", href: "/admin/pages" },
  nextSteps: { name: "What happens next", href: "/admin/pages" },
  included: { name: "In every plan", href: "/admin/pages" },
  pricing: { name: "Prices", href: "/admin/prices" },
  questions: { name: "Questions", href: "/admin/questions" },
  reviews: { name: "Reviews", href: "/admin/reviews" },
  posts: { name: "Blog", href: "/admin/blog" },
  text: { name: "Titles and text", href: "/admin/pages" },
  hidden: { name: "Sections switched on or off", href: "/admin/pages" },
  homeOrder: { name: "Order of the home page", href: "/admin/pages" },
  contact: { name: "Contact details", href: "/admin/settings" },
  examples: { name: "Example contact details", href: "/admin/settings" },
  social: { name: "Social profiles", href: "/admin/settings?tab=social" },
  seo: { name: "Search results", href: "/admin/search" },
  isSearchable: { name: "Search engines", href: "/admin/search" },
  switches: { name: "Switches and announcement", href: "/admin/kill-switch" },
};

/** "Home, Prices and 2 more" */
const inShort = (names: string[]) => {
  const all = [...new Set(names)];
  return all.length > 3 ? `${all.slice(0, 3).join(", ")} and ${all.length - 3} more` : all.join(", ");
};

/** What happened to a list, e.g. "2 added, 1 removed" */
function listChange<T>(before: T[], after: T[], idOf: (entry: T) => string) {
  const old = new Map(before.map((entry) => [idOf(entry), entry]));
  const now = new Map(after.map((entry) => [idOf(entry), entry]));
  const added = after.filter((entry) => !old.has(idOf(entry))).length;
  const removed = before.filter((entry) => !now.has(idOf(entry))).length;
  const changed = after.filter((entry) => old.has(idOf(entry)) && !isSame(old.get(idOf(entry)), entry)).length;
  const words = [added && `${added} added`, removed && `${removed} removed`, changed && `${changed} changed`].filter(Boolean);
  return words.join(", ") || "New order";
}

const keysThatDiffer = <T extends object>(before: T, after: T) =>
  ([...new Set([...Object.keys(before), ...Object.keys(after)])] as (keyof T & string)[]).filter((key) => !isSame(before[key], after[key]));

const switchNames: Record<keyof SiteDoc["switches"], string> = {
  isOffline: "Website on or off",
  offlineTitle: "Words of the offline page",
  offlineText: "Words of the offline page",
  hasWhatsAppButton: "WhatsApp button",
  hasContactForm: "Contact form",
  hasMotion: "Moving videos",
  banner: "Announcement",
};
const contactNames: Record<keyof SiteDoc["contact"], string> = {
  phone: "Phone",
  whatsapp: "WhatsApp",
  email: "Email",
  address: "Address",
  hours: "Opening hours",
};
const socialNames: Record<keyof SiteDoc["social"], string> = { instagram: "Instagram", youtube: "YouTube", linkedin: "LinkedIn" };
const byId = ({ id }: { id: string }) => id;

/** What exactly is different in a part, if there is something to say */
function detailsOf(key: keyof SiteDoc, before: SiteDoc, after: SiteDoc): string {
  switch (key) {
    case "places": {
      const names = new Map([...placesOf(before), ...placesOf(after)].map(({ id, label }) => [id, label]));
      return inShort(keysThatDiffer(before.places, after.places).map((id) => names.get(id) ?? "A place that is gone"));
    }
    case "text": {
      const changed = keysThatDiffer(before.text, after.text);
      return inShort(
        textFields.filter((field) => changed.includes(field.key)).map((field) => `${pages.find(({ id }) => id === field.page)?.name}: ${field.section}`),
      );
    }
    case "seo":
      return inShort(keysThatDiffer(before.seo, after.seo).map((path) => pages.find((page) => page.path === path)?.name ?? path));
    case "hidden": {
      const moved = [...before.hidden.filter((id) => !after.hidden.includes(id)), ...after.hidden.filter((id) => !before.hidden.includes(id))];
      return inShort(moved.map((id) => sections.find((section) => section.id === id)?.name ?? id));
    }
    case "switches":
      return inShort(keysThatDiffer(before.switches, after.switches).map((name) => switchNames[name]));
    case "contact":
      return inShort(keysThatDiffer(before.contact, after.contact).map((name) => contactNames[name]));
    case "social":
      return inShort(keysThatDiffer(before.social, after.social).map((name) => socialNames[name]));
    case "media":
      return listChange(before.media, after.media, byId);
    case "portfolio":
      return listChange(before.portfolio, after.portfolio, byId);
    case "categories":
      return listChange(before.categories, after.categories, byId);
    case "styles":
      return listChange(before.styles, after.styles, byId);
    case "reel":
      return listChange(before.reel, after.reel, byId);
    case "reviews":
      return listChange(before.reviews, after.reviews, byId);
    case "posts":
      return listChange(before.posts, after.posts, byId);
    case "services":
      return listChange(before.services, after.services, ({ slug }) => slug);
    case "isSearchable":
      return after.isSearchable ? "Let in" : "Kept away";
    default:
      return "";
  }
}

export type PartChange = { key: keyof SiteDoc; name: string; href: string; details: string };

/** The parts that differ between two versions of the site */
export function changesBetween(before: Partial<SiteDoc>, after: Partial<SiteDoc>): PartChange[] {
  const [old, now] = [withChanges(before), withChanges(after)];
  return (Object.keys(parts) as (keyof SiteDoc)[])
    .filter((key) => !isSame(old[key], now[key]))
    .map((key) => ({ key, ...parts[key], details: detailsOf(key, old, now) }));
}

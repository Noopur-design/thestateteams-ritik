import type { Service } from "@/lib/page-content";
import type { PageId } from "./texts";
import type { SiteDoc, VideoRef } from "./types";

/** A spot on the site that shows one video */
export type Place = {
  id: string;
  page: PageId;
  section: string;
  label: string;
  /** Shows the video of this other place, until it gets one of its own */
  follows?: string;
};

const servicePlaces = ({ slug, name }: Service): Place[] => [
  { id: `service.${slug}`, page: "service", section: name, label: `Main clip of ${name}` },
  { id: `home.card.${slug}`, page: "home", section: "What we clip", label: `Card: ${name}`, follows: `service.${slug}` },
  { id: `services.card.${slug}`, page: "services", section: "Cards", label: `Card: ${name}`, follows: `service.${slug}` },
  { id: `service.top.${slug}`, page: "service", section: name, label: `Top of the page ${name}`, follows: `service.${slug}` },
  { id: `service.other.${slug}`, page: "service", section: name, label: `Small card of ${name} on the other service pages`, follows: `service.${slug}` },
  { id: `menu.${slug}`, page: "all", section: "Menu", label: `Picture in the menu: ${name}`, follows: `service.${slug}` },
];

/** Every place with a single video. Rows and lists, such as the portfolio, are lists in SiteDoc. */
export const placesOf = ({ services, styles }: Pick<SiteDoc, "services" | "styles">): Place[] => [
  { id: "home.process", page: "home", section: "The four steps", label: "Next to the steps" },
  ...styles.map(({ id, name }): Place => ({ id: `style.${id}`, page: "all", section: "Editing styles", label: `Style: ${name}` })),
  { id: "how.top", page: "how", section: "Top", label: "Next to the title" },
  { id: "services.top", page: "services", section: "Top", label: "Next to the title" },
  { id: "portfolio.top", page: "portfolio", section: "Top", label: "Next to the title" },
  { id: "about.top", page: "about", section: "Top", label: "Next to the title" },
  { id: "contact.side", page: "contact", section: "Under the contact details", label: "In place of the chat picture" },
  ...services.flatMap(servicePlaces),
];

/** The first version. Places that are not listed here start empty or follow another place. */
export const firstPlaces: Record<string, VideoRef> = {
  "service.podcast-clipping": "clip-podcast",
  "service.talking-head-clipping": "clip-talking-head",
  "service.interview-clipping": "clip-interview",
  "service.gaming-clipping": "clip-night-race",
  "service.educational-clipping": "clip-lessons",
  "service.business-clipping": "clip-business",
  "service.livestream-clipping": "clip-event",
  "home.process": "clip-walkthrough",
  "how.top": "clip-recording-to-clips",
  "about.top": "business-obsession",
  "style.clean": "clip-style-clean",
  "style.dynamic": "clip-style-dynamic",
  "style.story": "clip-style-story",
};

const followed = (id: string) => id.replace(/^(home\.card|services\.card|service\.top|service\.other|menu)\./, "service.");

/** The id of the video that a place shows, or null */
export function videoAt(places: SiteDoc["places"], id: string): VideoRef {
  if (id in places) return places[id];
  const other = followed(id);
  return other !== id && other in places ? places[other] : null;
}

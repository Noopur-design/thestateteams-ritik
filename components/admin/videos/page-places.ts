import { placesOf, type Place } from "@/lib/cms/places";
import type { PageId } from "@/lib/cms/texts";
import type { SiteDoc } from "@/lib/cms/types";

/** One part of a page with the videos in it, as the screen "Website videos" lists them */
export type Block = {
  id: string;
  title: string;
  text?: string;
  /** The moving row and the extra row are lists of their own */
  kind: "places" | "reel" | "row";
  places: Place[];
  /** From lib/cms/sections.ts, if this part can be hidden */
  section?: string;
  /** Its places are on several pages, so each row says on which */
  isElsewhere?: boolean;
  /** Words on the page that the preview scrolls to */
  words?: string;
};

/** What the owner should know about a place, because the preview may not show it */
export const placeNotes: Record<string, string> = {
  "home.process": "Phones leave this video out, so that the steps fit on the screen. Set the preview to Computer to see it.",
  "contact.side": "Only computers show it. Without a video, a picture of a chat stands there.",
  "services.top": "Without a video, the title takes the whole width.",
  "portfolio.top": "Without a video, the title takes the whole width.",
  "about.top": "Without a video, the title takes the whole width.",
};

const rowText: Partial<Record<PageId, string>> = {
  home: "It stands above the questions, until you move it under Pages and text.",
  services: "It stands under the cards of the services.",
  service: "Every service page shows the same row, above the questions.",
  portfolio: "It stands at the end of the page.",
  how: "It stands under the steps.",
  pricing: "It stands above the table with both speeds.",
  about: "It stands between the two parts of the page.",
  contact: "It stands under the form.",
};

/** The parts of a page that show videos, from top to bottom. `slug`: the service, for the service pages. */
export function blocksOf(site: SiteDoc, page: PageId, slug: string): Block[] {
  const { text, homeOrder, services, rows } = site;
  const all = placesOf(site);
  const pick = (...starts: string[]) => all.filter(({ id }) => starts.some((start) => id === start || (start.endsWith(".") && id.startsWith(start))));
  const top = (id: string, words: string): Block => ({ id, title: "Top of the page", kind: "places", places: pick(id), words: text[words] });
  const styles = (section?: string): Block => ({
    id: "styles",
    title: "Editing styles",
    text: "Home and Services show the same three clips.",
    kind: "places",
    places: pick("style."),
    section,
    words: text["styles.title"],
  });
  const row: Block = {
    id: "row",
    title: "Extra row of clips",
    text: rowText[page],
    kind: "row",
    places: [],
    section: page === "home" ? "home.row" : undefined,
    words: rows[page]?.title,
  };

  switch (page) {
    case "home": {
      const parts: Record<string, Block> = {
        "home.services": {
          id: "cards",
          title: "What we clip",
          text: "Each card shows the main clip of its service, until you give it one of its own.",
          kind: "places",
          places: pick("home.card."),
          section: "home.services",
          words: text["home.services.title"],
        },
        "home.process": {
          id: "process",
          title: "The four steps",
          kind: "places",
          places: pick("home.process"),
          section: "home.process",
          words: text["home.process.title"],
        },
        "home.styles": styles("home.styles"),
        "home.row": row,
      };
      const order = [...homeOrder, ...Object.keys(parts).filter((id) => !homeOrder.includes(id))];
      const reel: Block = {
        id: "reel",
        title: "Moving row at the top",
        text: "The clips that move past under the title. Each one leads to a page.",
        kind: "reel",
        places: [],
        section: "home.reel",
        words: text["home.hero.text"],
      };
      return [reel, ...order.flatMap((id) => parts[id] ?? [])];
    }
    case "services":
      return [
        top("services.top", "services.top.title"),
        {
          id: "cards",
          title: "Cards of the services",
          text: "Each card shows the main clip of its service, until you give it one of its own.",
          kind: "places",
          places: pick("services.card."),
          words: services.find(({ isHidden }) => !isHidden)?.text,
        },
        row,
        styles("services.styles"),
      ];
    case "service": {
      const service = services.find((entry) => entry.slug === slug);
      if (!service) return [row];
      return [
        {
          id: "main",
          title: "Main clip",
          text: "Every other place of this service shows this clip too, until you give it one of its own.",
          kind: "places",
          places: pick(`service.${slug}`),
          words: service.headline,
        },
        { id: "own", title: "This page", kind: "places", places: pick(`service.top.${slug}`), words: service.headline },
        {
          id: "elsewhere",
          title: "On other pages",
          isElsewhere: true,
          kind: "places",
          places: pick(`home.card.${slug}`, `services.card.${slug}`, `service.other.${slug}`, `menu.${slug}`),
        },
        row,
      ];
    }
    case "portfolio":
      return [top("portfolio.top", "portfolio.top.title"), row];
    case "how":
      return [top("how.top", "how.top.title"), row];
    case "about":
      return [top("about.top", "about.top.title"), row];
    case "blog":
    case "faq":
      return [];
    case "contact":
      return [{ id: "side", title: "Under the contact details", kind: "places", places: pick("contact.side"), words: text["contact.top.title"] }, row];
    case "pricing":
      return [row];
    case "all":
      return [
        {
          id: "menu",
          title: "Menu",
          text: "The thumbnails in the Services menu on a computer. To see them, set the preview to Computer and point at Services.",
          kind: "places",
          places: pick("menu."),
        },
        styles(),
      ];
  }
}

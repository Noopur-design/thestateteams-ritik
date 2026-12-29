import type { ComponentType } from "react";
import { sections } from "@/lib/cms/sections";
import { textFields, type PageId, type TextField } from "@/lib/cms/texts";
import type { SiteDoc } from "@/lib/cms/types";
import { videoLink } from "./names";
import { Helpful, HeroWords, Included, NextSteps, Steps, Styles } from "./lists";

type Note = { text: string; href?: string; label?: string };

/** One part of a page: its texts, its list, and whether it can be switched off */
export type Block = {
  name: string;
  /** From lib/cms/sections.ts, for a part that can be switched off */
  id?: string;
  fields: TextField[];
  /** Other pages that show the same texts */
  alsoOn?: string;
  List?: ComponentType;
  note?: (site: SiteDoc) => Note | undefined;
};

/** Sections whose texts go by another name in lib/cms/texts.ts */
const textNames: Record<string, string> = { "all.call": "Above the footer", "pricing.table": "Table" };

/** Sections that stand on several pages. Their texts belong to "All pages". */
const shared: Record<string, { section: string; alsoOn: string }> = {
  "home.styles": { section: "Editing styles", alsoOn: "Services" },
  "services.styles": { section: "Editing styles", alsoOn: "Home" },
  "home.included": { section: "In every plan", alsoOn: "Pricing" },
  "pricing.included": { section: "In every plan", alsoOn: "Home" },
};

const lists: Record<string, ComponentType> = {
  "home/Top": HeroWords,
  "home/The four steps": Steps,
  "home/Editing styles": Styles,
  "home/In every plan": Included,
  "services/Editing styles": Styles,
  "how/The four steps": Steps,
  "how/What to send": Helpful,
  "pricing/In every plan": Included,
  "contact/What happens next": NextSteps,
  "all/Editing styles": Styles,
  "all/In every plan": Included,
};

const services: Note = { text: "What stands here is different for each service.", href: "/admin/services", label: "Go to Services" };
const prices: Note = { text: "The plans and their prices have a screen of their own.", href: "/admin/prices", label: "Go to Prices" };
const questions: Note = { text: "The questions and answers have a screen of their own.", href: "/admin/questions", label: "Go to Questions" };
const videos = (text: string, page: PageId, place?: string): Note => ({ text, href: videoLink(page, place), label: "Go to Website videos" });
const topVideo = (page: PageId, place: string) => () => videos("The video next to the title is chosen under Website videos.", page, place);

const notes: Record<string, Block["note"]> = {
  "home.reel": () => videos("The clips in this row are chosen under Website videos.", "home"),
  "home.process": () => videos("The video next to the steps is chosen under Website videos.", "home", "home.process"),
  "home.services": () => ({ ...services, text: "The cards show the names of your services." }),
  "home.pricing": () => prices,
  "home.reviews": ({ reviews }) => ({
    text: reviews.some(({ isHidden }) => !isHidden)
      ? "The reviews have a screen of their own."
      : "This section appears on the page once you have added a review.",
    href: "/admin/reviews",
    label: "Go to Reviews",
  }),
  "home.row": ({ rows }) =>
    videos(
      rows.home?.mediaIds.length
        ? "The title and the clips of this row are chosen under Website videos."
        : "This row appears on the page once you have put clips in it, under Website videos.",
      "home",
    ),
  "home.questions": () => questions,
  "service.points": () => services,
  "service.sources": () => services,
  "service.questions": () => services,
  "service.others": () => ({ ...services, text: "The cards show the names of your other services." }),
  "how.questions": () => questions,
  "pricing.questions": () => questions,
  "pricing.table": () => ({ ...prices, text: "The table is worked out from your prices." }),
};

/** Notes for parts that cannot be switched off */
const textNotes: Record<string, Block["note"]> = {
  "how/Top": topVideo("how", "how.top"),
  "services/Top": topVideo("services", "services.top"),
  "portfolio/Top": topVideo("portfolio", "portfolio.top"),
  "about/Top": topVideo("about", "about.top"),
  "blog/Top": () => ({ text: "The articles have a screen of their own.", href: "/admin/blog", label: "Go to Blog" }),
  "faq/Parts": () => ({ ...questions, text: "The questions and answers are the same as on Home, How It Works and Pricing." }),
  "contact/Chat picture": ({ places }) =>
    places["contact.side"]
      ? videos("A video stands in place of this picture, so these texts are not on the page at the moment.", "contact", "contact.side")
      : { text: "The picture is on large screens only, and phones leave it out." },
  "all/Above the footer": () => ({
    text: "The line below this title is the description of the website.",
    href: "/admin/search",
    label: "Go to Search results",
  }),
  "all/Card for everything else": () => ({ text: "The dark card after your services, on Home and on Services." }),
};

/** A page in its parts, from top to bottom */
export function blocksOf(page: PageId, order: string[]): Block[] {
  const own = textFields.filter((field) => field.page === page);
  const parts = sections.filter((section) => section.page === page);
  const place = ({ id }: { id: string }) => (order.includes(id) ? order.indexOf(id) : id === "home.reel" ? -1 : order.length);
  if (page === "home") parts.sort((a, b) => place(a) - place(b));

  const named = parts.map(({ id, name }): Block => {
    const common = shared[id];
    const section = common?.section ?? textNames[id] ?? name;
    const fields = common ? textFields.filter((field) => field.page === "all" && field.section === section) : own.filter((field) => field.section === section);
    return {
      id,
      name: textNames[id] ?? name,
      fields,
      alsoOn: common?.alsoOn,
      List: lists[`${page}/${section}`],
      note: notes[id] ?? textNotes[`${page}/${section}`],
    };
  });
  const rest = [...new Set(own.map(({ section }) => section))].filter((section) => !named.some(({ name }) => name === section));
  return [
    ...rest.map((section): Block => ({
      name: section,
      fields: own.filter((field) => field.section === section),
      List: lists[`${page}/${section}`],
      note: textNotes[`${page}/${section}`],
    })),
    ...named,
  ];
}

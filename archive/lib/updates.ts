import updates from "@/content/updates.json";
import type { Block } from "./rich-text";
import type { VideoData } from "./types";

/** A product update on /whats-new. It has an image, a video or neither. */
export type Update = {
  slug: string;
  title: string;
  /** For search results and link previews */
  description: string;
  date: string;
  /** The parts of Slate it is about */
  tags: string[];
  /** File name in public/images */
  image?: { file: string; alt?: string };
  video?: VideoData;
  body: Block[];
  button?: { label: string; href: string };
};

const all = updates as Update[];

/** All product updates, newest first */
export const getUpdates = () => all;
export const getUpdate = (slug: string) => all.find((update) => update.slug === slug);

/** The filters on /whats-new and the tags they show */
const groups = {
  mobile: ["iOS", "Android"],
  web: ["Web Editor"],
};

export type UpdateGroup = keyof typeof groups;

export const getGroups = ({ tags }: Update) => (Object.keys(groups) as UpdateGroup[]).filter((group) => groups[group].some((tag) => tags.includes(tag)));
